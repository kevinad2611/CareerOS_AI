import uuid
from datetime import UTC, datetime
from urllib.parse import quote_plus

from fastapi import status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.core.i18n import OutputLanguage, build_language_constraint
from app.modules.ai_gateway.schemas import AIFeature, PromptSpec
from app.modules.ai_gateway.service import AIGatewayService
from app.modules.audit.service import AuditService
from app.modules.auth.models import User
from app.modules.career.models import SkillGap
from app.modules.learning.models import LearningItem, LearningPlan
from app.modules.learning.schemas import (
    LearningGenerateRequest,
    LearningItemResponse,
    LearningItemStatus,
    LearningItemType,
    LearningItemUpdateRequest,
    LearningPlanLLMOutput,
    LearningPlanResponse,
)
from app.modules.profile.service import ProfileService
from app.modules.profile.taxonomy import format_taxonomy_path
from app.modules.subscription.quota import require_entitlement
from app.modules.subscription.schemas import SubscriptionTier

_PROVIDER_SEARCH_URLS: dict[str, str] = {
    "microsoft learn": "https://learn.microsoft.com/en-us/search/?terms=",
    "coursera": "https://www.coursera.org/search?query=",
    "udemy": "https://www.udemy.com/courses/search/?q=",
    "aws skill builder": "https://explore.skillbuilder.aws/learn/public/learning_plan/search?search=",
    "google career certificates": "https://grow.google/certificates/#?modal_active=none&q=",
    "datacamp": "https://www.datacamp.com/search?q=",
}


def _safe_provider_url(provider: str, title: str, raw_url: str) -> str:
    cleaned = raw_url.strip()
    if cleaned.startswith("https://") and len(cleaned) >= 12:
        return cleaned[:500]
    base = _PROVIDER_SEARCH_URLS.get(
        provider.strip().lower(), "https://www.coursera.org/search?query="
    )
    return f"{base}{quote_plus(title)}"[:500]


class LearningService:
    """Growth v2.1 Release 2.4 — Learning & Certification Recommendation Engine."""

    def __init__(self, ai_gateway: AIGatewayService | None = None) -> None:
        self._ai_gateway = ai_gateway or AIGatewayService()

    async def generate_recommendations(
        self,
        db: AsyncSession,
        user: User,
        payload: LearningGenerateRequest,
        *,
        ip_address: str | None = None,
        user_agent: str | None = None,
    ) -> LearningPlanResponse:
        await require_entitlement(
            db,
            user.id,
            flag="learning_recommendations",
            required_tier=SubscriptionTier.MONTHLY_PREMIUM,
            message=(
                "Tính năng Gợi ý Khóa học & Chứng chỉ thông minh yêu cầu Gói Premium Tháng "
                "(99.000 VNĐ/30 ngày) hoặc Professional (299.000 VNĐ/30 ngày)."
            ),
        )
        profile = await ProfileService.get_full_profile(db, user)
        latest_gap = await db.scalar(
            select(SkillGap)
            .where(SkillGap.user_id == user.id)
            .order_by(SkillGap.created_at.desc())
            .limit(1)
        )
        missing_skills = [
            str(m.get("skill", ""))
            for m in (latest_gap.missing_skills if latest_gap else [])
            if isinstance(m, dict) and m.get("skill")
        ]
        merged_focus = list(dict.fromkeys([*payload.focus_skills, *missing_skills]))[:10]
        taxonomy_path = format_taxonomy_path(
            profile.industry_group_code,
            profile.industry_sector_code,
            profile.specialization_code,
            language=payload.language,
        )

        prompt_spec = PromptSpec(
            role=(
                "Principal Learning Architect curating industry-recognized courses, "
                "certifications, and hands-on capstone projects from trusted providers."
            ),
            context={
                "target_role": payload.target_role,
                "career_taxonomy_path": taxonomy_path,
                "current_skills": [s.name for s in profile.skills][:20],
                "priority_focus_skills": merged_focus,
                "approved_providers": [
                    "Microsoft Learn",
                    "Coursera",
                    "Udemy",
                    "AWS Skill Builder",
                    "Google Career Certificates",
                    "DataCamp",
                    "Pluralsight",
                ],
                "output_language": payload.language.value,
            },
            task=(
                "Generate a focused Learning Plan with 6-8 structured items mixing courses, "
                "official certifications, and practical projects mapped to approved_providers "
                "with realistic https URLs, estimated_hours, difficulty (Beginner/Intermediate/"
                "Advanced), target_skill, and rationale."
            ),
            constraints=[
                "Use ONLY recognized, reputable providers from approved_providers.",
                "Every url must start with https:// pointing to the provider's official domain.",
                build_language_constraint(
                    payload.language,
                    domain="learning plan summary, item titles, and rationales",
                ),
            ],
            output_schema=LearningPlanLLMOutput.model_json_schema(),
            validation=[
                (
                    "items must contain 4 to 10 entries covering at least 2 certifications "
                    "and 3 courses."
                ),
                "Every rationale and summary must strictly match output_language.",
            ],
        )

        gateway_res = await self._ai_gateway.execute(
            db,
            user_id=user.id,
            feature=AIFeature.LEARNING_RECOMMENDATION,
            prompt_spec=prompt_spec,
            response_schema=LearningPlanLLMOutput,
            billable=True,
        )
        out = gateway_res.data
        now = datetime.now(UTC)

        plan = LearningPlan(
            id=uuid.uuid4(),
            user_id=user.id,
            target_role=payload.target_role.strip(),
            language=payload.language.value,
            summary=out.summary,
            model_used=gateway_res.model,
            created_at=now,
        )
        db.add(plan)
        await db.flush()

        rows: list[LearningItem] = []
        for item in out.items:
            row = LearningItem(
                id=uuid.uuid4(),
                plan_id=plan.id,
                user_id=user.id,
                item_type=item.item_type.value,
                title=item.title,
                provider=item.provider,
                target_skill=item.target_skill,
                difficulty=item.difficulty,
                estimated_hours=item.estimated_hours,
                url=_safe_provider_url(item.provider, item.title, item.url),
                rationale=item.rationale,
                status="todo",
                click_count=0,
            )
            db.add(row)
            rows.append(row)

        await AuditService.log_event(
            db,
            action="learning.plan_generated",
            resource_type="learning_plan",
            user_id=user.id,
            resource_id=plan.id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={"target_role": plan.target_role, "item_count": len(rows)},
        )
        from app.modules.analytics.service import AnalyticsService

        await AnalyticsService.track_event(
            db,
            user_id=user.id,
            event_name="LearningPlanGenerated",
            context="learning",
            metadata={"plan_id": str(plan.id), "item_count": len(rows)},
        )
        await db.commit()
        return self._map_plan(plan, rows)

    async def list_plans(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
    ) -> list[LearningPlanResponse]:
        plans_res = await db.scalars(
            select(LearningPlan)
            .where(LearningPlan.user_id == user_id)
            .order_by(LearningPlan.created_at.desc())
            .limit(10)
        )
        plans = list(plans_res.all() if plans_res is not None else [])
        if not plans:
            return []

        plan_ids = [p.id for p in plans]
        items_res = await db.scalars(select(LearningItem).where(LearningItem.plan_id.in_(plan_ids)))
        by_plan: dict[uuid.UUID, list[LearningItem]] = {}
        for item in items_res.all() if items_res is not None else []:
            by_plan.setdefault(item.plan_id, []).append(item)

        return [self._map_plan(p, by_plan.get(p.id, [])) for p in plans]

    async def update_item(
        self,
        db: AsyncSession,
        user: User,
        item_id: uuid.UUID,
        payload: LearningItemUpdateRequest,
    ) -> LearningItemResponse:
        item = await db.scalar(
            select(LearningItem).where(
                LearningItem.id == item_id,
                LearningItem.user_id == user.id,
            )
        )
        if item is None:
            raise AppException(
                code="LEARNING_ITEM_NOT_FOUND",
                message="Learning recommendation item not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        if payload.status is not None:
            item.status = payload.status.value
            item.completed_at = (
                datetime.now(UTC) if payload.status == LearningItemStatus.COMPLETED else None
            )
        if payload.record_click:
            item.click_count = int(item.click_count or 0) + 1
            from app.modules.analytics.service import AnalyticsService

            await AnalyticsService.track_event(
                db,
                user_id=user.id,
                event_name="CourseClicked",
                context="learning",
                metadata={"provider": item.provider, "title": item.title},
            )
        await db.commit()
        return self._map_item(item)

    @classmethod
    def _map_plan(cls, plan: LearningPlan, items: list[LearningItem]) -> LearningPlanResponse:
        mapped = [cls._map_item(i) for i in items]
        completed = sum(1 for i in mapped if i.status == LearningItemStatus.COMPLETED)
        return LearningPlanResponse(
            plan_id=plan.id,
            target_role=plan.target_role,
            language=OutputLanguage(plan.language if plan.language in ("vi", "en") else "vi"),
            summary=plan.summary,
            model_used=plan.model_used,
            items=mapped,
            completed_count=completed,
            total_count=len(mapped),
            created_at=plan.created_at,
        )

    @staticmethod
    def _map_item(item: LearningItem) -> LearningItemResponse:
        return LearningItemResponse(
            item_id=item.id,
            item_type=LearningItemType(item.item_type),
            title=item.title,
            provider=item.provider,
            target_skill=item.target_skill,
            difficulty=item.difficulty,
            estimated_hours=item.estimated_hours,
            url=item.url,
            rationale=item.rationale,
            status=LearningItemStatus(item.status),
            click_count=int(item.click_count or 0),
            completed_at=item.completed_at,
        )
