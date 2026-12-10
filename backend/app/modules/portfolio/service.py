import re
import unicodedata
import uuid
from datetime import UTC, datetime

from fastapi import status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.exceptions import AppException
from app.core.i18n import build_language_constraint
from app.core.storage import R2StorageClient
from app.modules.ai_gateway.schemas import AIFeature, PromptSpec
from app.modules.ai_gateway.service import AIGatewayService
from app.modules.audit.service import AuditService
from app.modules.auth.models import User
from app.modules.portfolio.models import Portfolio
from app.modules.portfolio.pdf_qr import generate_portfolio_pdf, generate_qr_code_png
from app.modules.portfolio.schemas import (
    PortfolioContentLLMOutput,
    PortfolioGenerateRequest,
    PortfolioResponse,
    PortfolioTemplate,
    PublicPortfolioResponse,
)
from app.modules.profile.service import ProfileService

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
    return slug[:60]


class PortfolioService:
    """SF-05 AI Portfolio Generator service (4 templates, Public URL, PDF, QR on R2)."""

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
        slug = payload.slug or _slugify(user.full_name)

        existing_by_slug = await db.scalar(
            select(Portfolio).where(Portfolio.slug == slug, Portfolio.deleted_at.is_(None))
        )
        if existing_by_slug is not None and existing_by_slug.user_id != user.id:
            raise AppException(
                code="SLUG_ALREADY_TAKEN",
                message="This portfolio URL slug is already in use. Please choose another.",
                status_code=status.HTTP_409_CONFLICT,
            )

        profile = await ProfileService.get_full_profile(db, user)
        settings = get_settings()
        portfolio_url = f"{settings.public_web_url.rstrip('/')}/p/{slug}"

        prompt_spec = PromptSpec(
            role=(
                "Executive Personal Branding Copywriter and Technical Portfolio Designer "
                "for IT & Engineering professionals."
            ),
            context={
                "template": payload.template.value,
                "template_focus": _TEMPLATE_GUIDANCE[payload.template],
                "output_language": payload.language.value,
                "full_name": profile.full_name,
                "title": profile.title,
                "current_role": profile.current_role,
                "target_role": profile.target_role,
                "bio": profile.bio,
                "skills": [s.name for s in profile.skills],
                "experiences": [e.model_dump(mode="json") for e in profile.experiences[:5]],
                "certifications": [c.model_dump(mode="json") for c in profile.certifications[:5]],
            },
            task=(
                "Generate polished, recruiter-ready portfolio copy tailored to the selected "
                "template: hero_title, hero_subtitle, about narrative, core_skills, 2-4 metric "
                "highlights, 2-4 featured projects/case studies, and a concise call_to_action."
            ),
            constraints=[
                "Ground every project, employer, and skill strictly in CONTEXT.",
                "Highlight quantified impact matching the chosen template style.",
                build_language_constraint(
                    payload.language,
                    domain=(
                        "portfolio copy (hero_title, hero_subtitle, about, highlights labels, "
                        "projects, call_to_action)"
                    ),
                ),
            ],
            output_schema=PortfolioContentLLMOutput.model_json_schema(),
            validation=[
                "highlights must contain at least 2 items.",
                "projects must contain at least 2 items.",
                "core_skills must contain at least 2 items.",
            ],
        )

        gateway_res = await self._ai_gateway.execute(
            db,
            user_id=user.id,
            feature=AIFeature.PORTFOLIO_GENERATION,
            prompt_spec=prompt_spec,
            response_schema=PortfolioContentLLMOutput,
        )
        content = gateway_res.data.model_copy(update={"language": payload.language})
        portfolio_id = existing_by_slug.id if existing_by_slug else uuid.uuid4()

        pdf_bytes = generate_portfolio_pdf(
            full_name=profile.full_name,
            template=payload.template.value,
            content=content,
            portfolio_url=portfolio_url,
            experiences=profile.experiences,
            certifications=profile.certifications,
            language=payload.language,
        )
        qr_bytes = generate_qr_code_png(portfolio_url)

        pdf_url = self._storage.upload_bytes(
            object_key=f"portfolios/{user.id}/{portfolio_id}/portfolio.pdf",
            data=pdf_bytes,
            content_type="application/pdf",
        )
        qr_url = self._storage.upload_bytes(
            object_key=f"portfolios/{user.id}/{portfolio_id}/qr.png",
            data=qr_bytes,
            content_type="image/png",
        )

        now = datetime.now(UTC)
        if existing_by_slug is not None:
            portfolio = existing_by_slug
            portfolio.resume_id = payload.resume_id
            portfolio.template = payload.template.value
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
            metadata={"slug": slug, "template": payload.template.value},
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

    async def get_public_portfolio(
        self,
        db: AsyncSession,
        slug: str,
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

        user = await db.scalar(select(User).where(User.id == portfolio.user_id))
        if user is None:
            raise AppException(
                code="PORTFOLIO_NOT_FOUND",
                message="Portfolio owner not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        profile = await ProfileService.get_full_profile(db, user)
        return PublicPortfolioResponse(
            full_name=profile.full_name,
            title=profile.title,
            location=profile.location,
            linkedin_url=profile.linkedin_url,
            github_url=profile.github_url,
            template=PortfolioTemplate(portfolio.template),
            slug=portfolio.slug,
            portfolio_url=portfolio.portfolio_url,
            pdf_url=portfolio.pdf_url,
            qr_url=portfolio.qr_url,
            content=PortfolioContentLLMOutput.model_validate(portfolio.content),
            experiences=profile.experiences,
            educations=profile.educations,
            certifications=profile.certifications,
        )

    @staticmethod
    def _map_portfolio(row: Portfolio) -> PortfolioResponse:
        return PortfolioResponse(
            portfolio_id=row.id,
            template=PortfolioTemplate(row.template),
            slug=row.slug,
            portfolio_url=row.portfolio_url,
            pdf_url=row.pdf_url,
            qr_url=row.qr_url,
            content=PortfolioContentLLMOutput.model_validate(row.content),
            is_published=row.is_published,
            model_used=row.model_used,
            created_at=row.created_at,
            updated_at=row.updated_at,
        )
