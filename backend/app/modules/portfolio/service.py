import re
import unicodedata
import uuid
from datetime import UTC, datetime

from fastapi import status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.exceptions import AppException
from app.core.i18n import OutputLanguage, build_language_constraint
from app.core.storage import R2StorageClient
from app.modules.ai_gateway.schemas import AIFeature, PromptSpec
from app.modules.ai_gateway.service import AIGatewayService
from app.modules.audit.service import AuditService
from app.modules.auth.models import User
from app.modules.portfolio.models import Portfolio
from app.modules.portfolio.pdf_qr import generate_portfolio_pdf, generate_qr_code_png
from app.modules.portfolio.schemas import (
    CustomDomainUpdateRequest,
    PortfolioContentLLMOutput,
    PortfolioGenerateRequest,
    PortfolioResponse,
    PortfolioTemplate,
    PublicPortfolioResponse,
)
from app.modules.profile.service import ProfileService
from app.modules.profile.taxonomy import format_taxonomy_path
from app.modules.subscription.quota import get_user_tier_and_entitlements

_TEMPLATE_GUIDANCE: dict[PortfolioTemplate, str] = {
    PortfolioTemplate.IT_PROFESSIONAL: (
        "Emphasize infrastructure reliability, SLA uptime, systems administration, and security."
    ),
    PortfolioTemplate.DATA_ANALYST: (
        "Emphasize business KPIs, SQL/BI analytics, dashboards, data modeling, and revenue impact."
    ),
    PortfolioTemplate.ENGINEER: (
        "Emphasize system architecture, engineering rigor, code/automation, and measurable scale."
    ),
    PortfolioTemplate.MANAGER: (
        "Emphasize leadership scope, team growth, delivery velocity, budgeting, and strategy."
    ),
}


def _slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-z0-9]+", "-", normalized.lower()).strip("-")
    if len(slug) < 3:
        slug = f"pro-{uuid.uuid4().hex[:6]}"
    return slug[:56]


def _default_slug_for_language(full_name: str, language: OutputLanguage) -> str:
    base = _slugify(full_name)
    suffix = f"-{language.value}"
    if base.endswith(suffix):
        return base[:60]
    return f"{base}{suffix}"[:60]


def _build_strict_portfolio_language_rules(language: OutputLanguage) -> list[str]:
    if language == OutputLanguage.EN:
        return [
            build_language_constraint(
                language,
                domain=(
                    "portfolio fields (hero_title, hero_subtitle, localized_location, about, "
                    "core_skills, highlights, projects, experiences, educations, "
                    "certifications, call_to_action)"
                ),
            ),
            (
                "STRICT ZERO MIXED-LANGUAGE RULE (ENGLISH): Translate and adapt EVERY single "
                "input field from CONTEXT into 100% fluent, natural executive English — including "
                "localized_location (e.g. 'Tp. Hồ Chí Minh' -> 'Ho Chi Minh City, Vietnam'), "
                "every experience position, company legal entity "
                "(e.g. 'Công ty TNHH' -> 'Co., Ltd.', 'Công ty Cổ phần' -> 'JSC'), "
                "every experience description, every education degree/institution, "
                "and every certification. NEVER leave Vietnamese sentences, Vietnamese "
                "phrases, or Vietnamese diacritics in any output field (except the person's proper "
                "name if explicitly quoted)."
            ),
        ]
    return [
        build_language_constraint(
            language,
            domain=(
                "portfolio fields (hero_title, hero_subtitle, localized_location, about, "
                "core_skills, highlights, projects, experiences, educations, "
                "certifications, call_to_action)"
            ),
        ),
        (
            "STRICT ZERO MIXED-LANGUAGE RULE (VIETNAMESE): Write and translate 100% of every "
            "output field — including hero_title, hero_subtitle, localized_location, about, "
            "highlights, projects, experiences (chức danh, mô tả công việc), educations, "
            "certifications, and call_to_action — into natural, polished Vietnamese. "
            "Translate English narrative text and job descriptions into Vietnamese; keep ONLY "
            "internationally standard technical terms, product/brand names, and certification "
            "acronyms (e.g. Microsoft 365, Azure AD, Power BI, SQL, AWS, Cisco, ITIL, ISO 27001)."
        ),
    ]


class PortfolioService:
    """SF-05 AI Portfolio Generator service (independent VI/EN portfolios, 4 templates, PDF, QR)."""

    def __init__(
        self,
        ai_gateway: AIGatewayService | None = None,
        storage_client: R2StorageClient | None = None,
    ) -> None:
        self._ai_gateway = ai_gateway or AIGatewayService()
        self._storage = storage_client or R2StorageClient()

    async def generate_portfolio(
        self,
        db: AsyncSession,
        user: User,
        payload: PortfolioGenerateRequest,
        *,
        ip_address: str | None = None,
        user_agent: str | None = None,
    ) -> PortfolioResponse:
        lang = payload.language

        existing_for_lang = await db.scalar(
            select(Portfolio).where(
                Portfolio.user_id == user.id,
                Portfolio.language == lang.value,
                Portfolio.deleted_at.is_(None),
            )
        )

        if existing_for_lang is None:
            existing_other_lang = await db.scalar(
                select(Portfolio.id).where(
                    Portfolio.user_id == user.id,
                    Portfolio.language != lang.value,
                    Portfolio.deleted_at.is_(None),
                )
            )
            if existing_other_lang is not None:
                _, entitlements = await get_user_tier_and_entitlements(db, user.id)
                if not entitlements.bilingual_portfolio:
                    raise AppException(
                        code="FEATURE_REQUIRES_PREMIUM",
                        message=(
                            "Xuất bản đồng thời 2 phiên bản Portfolio VI & EN độc lập là quyền "
                            "lợi của Gói Premium Tháng (99.000 VNĐ/30 ngày)."
                        ),
                        status_code=status.HTTP_402_PAYMENT_REQUIRED,
                    )

        explicit_slug = payload.slug is not None
        if explicit_slug:
            slug = payload.slug or _default_slug_for_language(user.full_name, lang)
        elif existing_for_lang is not None:
            slug = existing_for_lang.slug
        else:
            slug = _default_slug_for_language(user.full_name, lang)

        existing_by_slug = await db.scalar(
            select(Portfolio).where(Portfolio.slug == slug, Portfolio.deleted_at.is_(None))
        )
        if existing_by_slug is not None and (
            existing_for_lang is None or existing_by_slug.id != existing_for_lang.id
        ):
            if existing_by_slug.user_id != user.id:
                raise AppException(
                    code="SLUG_ALREADY_TAKEN",
                    message="This portfolio URL slug is already in use. Please choose another.",
                    status_code=status.HTTP_409_CONFLICT,
                )
            if explicit_slug:
                raise AppException(
                    code="SLUG_ALREADY_TAKEN",
                    message=(
                        "This slug is already used by your other language portfolio. "
                        "Use distinct slugs for Vietnamese (VI) and English (EN) versions "
                        f"(e.g. '{slug}-{lang.value}')."
                    ),
                    status_code=status.HTTP_409_CONFLICT,
                )
            slug = f"{_slugify(user.full_name)}-{lang.value}-{uuid.uuid4().hex[:4]}"[:60]

        profile = await ProfileService.get_full_profile(db, user)
        settings = get_settings()
        portfolio_url = f"{settings.public_web_url.rstrip('/')}/p/{slug}"

        taxonomy_path = format_taxonomy_path(
            profile.industry_group_code,
            profile.industry_sector_code,
            profile.specialization_code,
            language=lang,
        )

        prompt_spec = PromptSpec(
            role=(
                "Executive Personal Branding Copywriter, Bilingual Career Translator, and "
                "Portfolio Designer across all professional industries."
            ),
            context={
                "template": payload.template.value,
                "template_focus": _TEMPLATE_GUIDANCE[payload.template],
                "output_language": lang.value,
                "career_taxonomy_path": taxonomy_path,
                "full_name": profile.full_name,
                "title": profile.title,
                "location": profile.location,
                "current_role": profile.current_role,
                "target_role": profile.target_role,
                "bio": profile.bio,
                "skills": [s.name for s in profile.skills],
                "experiences": [e.model_dump(mode="json") for e in profile.experiences[:8]],
                "educations": [ed.model_dump(mode="json") for ed in profile.educations[:5]],
                "certifications": [c.model_dump(mode="json") for c in profile.certifications[:8]],
            },
            task=(
                "Generate a 100%-localized, recruiter-ready portfolio tailored to the selected "
                "template and output_language: hero_title, hero_subtitle, localized_location, "
                "about narrative, core_skills, 2-4 metric highlights, 2-4 featured projects/case "
                "studies, fully translated experiences (preserving every employer and date range "
                "from CONTEXT), fully translated educations, fully translated certifications, "
                "and a concise call_to_action."
            ),
            constraints=[
                (
                    "Ground every employer, date, project, education, certification, "
                    "and skill strictly in CONTEXT."
                ),
                "Highlight quantified impact matching the chosen template style.",
                (
                    "Preserve chronological order and factual dates of all experiences, "
                    "educations, and certifications."
                ),
                *_build_strict_portfolio_language_rules(lang),
            ],
            output_schema=PortfolioContentLLMOutput.model_json_schema(),
            validation=[
                "highlights must contain at least 2 items.",
                "projects must contain at least 2 items.",
                "core_skills must contain at least 2 items.",
                (
                    "experiences must cover the entries provided in CONTEXT "
                    "(empty list only if CONTEXT.experiences is empty)."
                ),
                (
                    "Every single text field must strictly match output_language "
                    "with zero mixed-language leakage."
                ),
            ],
        )

        gateway_res = await self._ai_gateway.execute(
            db,
            user_id=user.id,
            feature=AIFeature.PORTFOLIO_GENERATION,
            prompt_spec=prompt_spec,
            response_schema=PortfolioContentLLMOutput,
        )
        content = gateway_res.data.model_copy(update={"language": lang})
        portfolio_id = existing_for_lang.id if existing_for_lang else uuid.uuid4()

        avatar_bytes: bytes | None = None
        if profile.avatar_url:
            avatar_key = await ProfileService.get_avatar_object_key(db, user.id)
            if isinstance(avatar_key, str) and avatar_key:
                avatar_bytes = self._storage.download_bytes(avatar_key)

        pdf_bytes = generate_portfolio_pdf(
            full_name=profile.full_name,
            template=payload.template.value,
            content=content,
            portfolio_url=portfolio_url,
            experiences=content.experiences,
            educations=content.educations,
            certifications=content.certifications,
            language=lang,
            avatar_bytes=avatar_bytes,
            taxonomy_path=taxonomy_path,
        )
        qr_tracking_url = f"{portfolio_url}?src=qr"
        qr_bytes = generate_qr_code_png(qr_tracking_url)

        pdf_url = self._storage.upload_bytes(
            object_key=f"portfolios/{user.id}/{portfolio_id}/portfolio-{lang.value}.pdf",
            data=pdf_bytes,
            content_type="application/pdf",
        )
        qr_url = self._storage.upload_bytes(
            object_key=f"portfolios/{user.id}/{portfolio_id}/qr-{lang.value}.png",
            data=qr_bytes,
            content_type="image/png",
        )

        now = datetime.now(UTC)
        if existing_for_lang is not None:
            portfolio = existing_for_lang
            portfolio.resume_id = payload.resume_id
            portfolio.language = lang.value
            portfolio.template = payload.template.value
            portfolio.slug = slug
            portfolio.portfolio_url = portfolio_url
            portfolio.pdf_url = pdf_url
            portfolio.qr_url = qr_url
            portfolio.content = content.model_dump(mode="json")
            portfolio.is_published = True
            portfolio.model_used = gateway_res.model
            portfolio.updated_at = now
        else:
            portfolio = Portfolio(
                id=portfolio_id,
                user_id=user.id,
                resume_id=payload.resume_id,
                language=lang.value,
                template=payload.template.value,
                slug=slug,
                portfolio_url=portfolio_url,
                pdf_url=pdf_url,
                qr_url=qr_url,
                content=content.model_dump(mode="json"),
                is_published=True,
                model_used=gateway_res.model,
                created_at=now,
                updated_at=now,
            )
            db.add(portfolio)
            await db.flush()

        await AuditService.log_event(
            db,
            action="portfolio.published",
            resource_type="portfolio",
            user_id=user.id,
            resource_id=portfolio.id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={
                "slug": slug,
                "template": payload.template.value,
                "language": lang.value,
            },
        )
        await db.commit()
        return self._map_portfolio(portfolio)

    async def list_user_portfolios(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
    ) -> list[PortfolioResponse]:
        rows = (
            await db.scalars(
                select(Portfolio)
                .where(Portfolio.user_id == user_id, Portfolio.deleted_at.is_(None))
                .order_by(Portfolio.updated_at.desc())
            )
        ).all()
        return [self._map_portfolio(row) for row in rows]

    async def update_custom_domain(
        self,
        db: AsyncSession,
        user: User,
        portfolio_id: uuid.UUID,
        payload: CustomDomainUpdateRequest,
        *,
        ip_address: str | None = None,
        user_agent: str | None = None,
    ) -> PortfolioResponse:
        _, entitlements = await get_user_tier_and_entitlements(db, user.id)
        if not entitlements.custom_domain:
            raise AppException(
                code="FEATURE_REQUIRES_PREMIUM",
                message=(
                    "Gắn Tên miền riêng (Custom Domain) là quyền lợi của "
                    "Gói Premium Tháng (99.000 VNĐ/30 ngày)."
                ),
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
            )

        portfolio = await db.scalar(
            select(Portfolio).where(
                Portfolio.id == portfolio_id,
                Portfolio.user_id == user.id,
                Portfolio.deleted_at.is_(None),
            )
        )
        if portfolio is None:
            raise AppException(
                code="PORTFOLIO_NOT_FOUND",
                message="Portfolio was not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        if payload.custom_domain is not None:
            conflict = await db.scalar(
                select(Portfolio.id).where(
                    Portfolio.custom_domain == payload.custom_domain,
                    Portfolio.id != portfolio.id,
                    Portfolio.deleted_at.is_(None),
                )
            )
            if conflict is not None:
                raise AppException(
                    code="CUSTOM_DOMAIN_TAKEN",
                    message="This custom domain is already linked to another portfolio.",
                    status_code=status.HTTP_409_CONFLICT,
                )

        portfolio.custom_domain = payload.custom_domain
        portfolio.updated_at = datetime.now(UTC)
        await AuditService.log_event(
            db,
            action="portfolio.custom_domain_updated",
            resource_type="portfolio",
            user_id=user.id,
            resource_id=portfolio.id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={"custom_domain": payload.custom_domain},
        )
        await db.commit()
        return self._map_portfolio(portfolio)

    async def get_public_portfolio(
        self,
        db: AsyncSession,
        slug: str,
        *,
        source: str | None = None,
    ) -> PublicPortfolioResponse:
        portfolio = await db.scalar(
            select(Portfolio).where(
                Portfolio.slug == slug.lower(),
                Portfolio.is_published.is_(True),
                Portfolio.deleted_at.is_(None),
            )
        )
        if portfolio is None:
            raise AppException(
                code="PORTFOLIO_NOT_FOUND",
                message="Portfolio was not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        normalized_source = (source or "").strip().lower()
        if normalized_source != "meta":
            now = datetime.now(UTC)
            portfolio.view_count = int(getattr(portfolio, "view_count", 0) or 0) + 1
            if normalized_source == "qr":
                portfolio.qr_scan_count = int(getattr(portfolio, "qr_scan_count", 0) or 0) + 1
            portfolio.last_viewed_at = now
            await db.commit()

        user = await db.scalar(select(User).where(User.id == portfolio.user_id))
        if user is None:
            raise AppException(
                code="PORTFOLIO_NOT_FOUND",
                message="Portfolio owner not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        siblings_result = await db.scalars(
            select(Portfolio).where(
                Portfolio.user_id == portfolio.user_id,
                Portfolio.is_published.is_(True),
                Portfolio.deleted_at.is_(None),
            )
        )
        sibling_rows = siblings_result.all() if siblings_result is not None else []
        lang = OutputLanguage(
            portfolio.language
            if getattr(portfolio, "language", None) in ("vi", "en")
            else portfolio.content.get("language", "vi")
        )
        alternate_slugs: dict[str, str] = {lang.value: portfolio.slug}
        for row in sibling_rows:
            row_lang = (
                row.language
                if getattr(row, "language", None) in ("vi", "en")
                else row.content.get("language", "vi")
            )
            alternate_slugs[str(row_lang)] = row.slug

        content = PortfolioContentLLMOutput.model_validate(portfolio.content).model_copy(
            update={"language": lang}
        )
        profile = await ProfileService.get_full_profile(db, user)
        return PublicPortfolioResponse(
            full_name=profile.full_name,
            title=profile.title,
            location=content.localized_location or profile.location,
            linkedin_url=profile.linkedin_url,
            github_url=profile.github_url,
            avatar_url=profile.avatar_url,
            industry_group_code=profile.industry_group_code,
            industry_sector_code=profile.industry_sector_code,
            specialization_code=profile.specialization_code,
            language=lang,
            alternate_slugs=alternate_slugs,
            template=PortfolioTemplate(portfolio.template),
            slug=portfolio.slug,
            portfolio_url=portfolio.portfolio_url,
            custom_domain=getattr(portfolio, "custom_domain", None),
            pdf_url=portfolio.pdf_url,
            qr_url=portfolio.qr_url,
            content=content,
            experiences=profile.experiences,
            educations=profile.educations,
            certifications=profile.certifications,
        )

    @staticmethod
    def _map_portfolio(row: Portfolio) -> PortfolioResponse:
        raw_lang = getattr(row, "language", None)
        lang_str = (
            raw_lang
            if raw_lang in ("vi", "en")
            else str(row.content.get("language", OutputLanguage.VI.value))
        )
        lang = OutputLanguage(lang_str if lang_str in ("vi", "en") else "vi")
        content = PortfolioContentLLMOutput.model_validate(row.content).model_copy(
            update={"language": lang}
        )
        return PortfolioResponse(
            portfolio_id=row.id,
            language=lang,
            template=PortfolioTemplate(row.template),
            slug=row.slug,
            portfolio_url=row.portfolio_url,
            pdf_url=row.pdf_url,
            qr_url=row.qr_url,
            custom_domain=getattr(row, "custom_domain", None),
            view_count=int(getattr(row, "view_count", 0) or 0),
            qr_scan_count=int(getattr(row, "qr_scan_count", 0) or 0),
            last_viewed_at=getattr(row, "last_viewed_at", None),
            content=content,
            is_published=row.is_published,
            model_used=row.model_used,
            created_at=row.created_at,
            updated_at=row.updated_at,
        )
