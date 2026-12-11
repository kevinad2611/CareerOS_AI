import uuid
from datetime import UTC, datetime

from fastapi import status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.core.i18n import OutputLanguage, build_language_constraint
from app.modules.ai_gateway.schemas import AIFeature, PromptSpec
from app.modules.ai_gateway.service import AIGatewayService
from app.modules.audit.service import AuditService
from app.modules.auth.models import User
from app.modules.profile.service import ProfileService
from app.modules.profile.taxonomy import format_taxonomy_path
from app.modules.salary.models import SalaryReport, SkillROIItem
from app.modules.salary.schemas import (
    CompensationTrendPoint,
    PromotionForecastSchema,
    SalaryAnalyzeRequest,
    SalaryIntelligenceLLMOutput,
    SalaryReportResponse,
    SeniorityLevel,
    SkillROISchema,
)
from app.modules.subscription.quota import (
    get_user_tier_and_entitlements,
    require_entitlement,
)
from app.modules.subscription.schemas import SubscriptionTier


class SalaryService:
    """Growth v2.1 Release 2.1 — Salary Intelligence (FR-201..FR-204)."""

    def __init__(self, ai_gateway: AIGatewayService | None = None) -> None:
        self._ai_gateway = ai_gateway or AIGatewayService()

    async def analyze_salary(
        self,
        db: AsyncSession,
        user: User,
        payload: SalaryAnalyzeRequest,
        *,
        ip_address: str | None = None,
        user_agent: str | None = None,
    ) -> SalaryReportResponse:
        _, entitlements = await require_entitlement(
            db,
            user.id,
            flag="salary_intelligence",
            required_tier=SubscriptionTier.MONTHLY_PREMIUM,
            message=(
                "Trí tuệ Lương & Skill ROI yêu cầu Gói Premium Tháng (99.000 VNĐ/30 ngày) "
                "hoặc Professional (299.000 VNĐ/30 ngày)."
            ),
        )
        if payload.seniority_level in (SeniorityLevel.MANAGER, SeniorityLevel.DIRECTOR):
            _, entitlements = await require_entitlement(
                db,
                user.id,
                flag="executive_salary_forecast",
                required_tier=SubscriptionTier.PROFESSIONAL,
                message=(
                    "Khung lương cấp quản lý (Manager / Director) & Dự báo Thăng tiến chuyên sâu "
                    "yêu cầu Gói Professional (299.000 VNĐ/30 ngày)."
                ),
            )
        profile = await ProfileService.get_full_profile(db, user)
        taxonomy_path = format_taxonomy_path(
            profile.industry_group_code,
            profile.industry_sector_code,
            profile.specialization_code,
            language=payload.language,
        )

        prompt_spec = PromptSpec(
            role=(
                "Principal Compensation Economist & SEA/Vietnam Market Intelligence Analyst "
                "producing grounded salary benchmarks, Skill ROI, and promotion forecasts."
            ),
            context={
                "role_title": payload.role_title,
                "seniority_level": payload.seniority_level.value,
                "location": payload.location,
                "current_salary_monthly_vnd": payload.current_salary_monthly,
                "career_taxonomy_path": taxonomy_path,
                "output_language": payload.language.value,
                "candidate_skills": [s.name for s in profile.skills][:25],
                "candidate_certifications": [c.name for c in profile.certifications][:10],
                "candidate_experience_count": len(profile.experiences),
            },
            task=(
                "Produce a realistic Vietnam / SEA market compensation report in gross monthly "
                "VND (integer amounts like 25000000, 45000000, 80000000) containing: "
                "(1) min_monthly < median_monthly < p75_monthly < max_monthly, "
                "(2) market_summary, (3) 4-5 high-ROI skills/certifications (skill_roi) with "
                "estimated_uplift_pct and estimated_uplift_monthly in VND, "
                "(4) promotion_forecast to the next logical career tier, "
                "(5) compensation_trends for 2024..2028, and (6) 4 actionable negotiation_tips."
            ),
            constraints=[
                "All monetary values must be realistic gross monthly VND integers.",
                "Ensure min_monthly <= median_monthly <= p75_monthly <= max_monthly.",
                "Ground promotion_forecast and skill_roi in candidate_skills and role_title.",
                build_language_constraint(
                    payload.language,
                    domain="salary intelligence report, skill ROI rationales, and negotiation tips",
                ),
            ],
            output_schema=SalaryIntelligenceLLMOutput.model_json_schema(),
            validation=[
                "min_monthly <= median_monthly <= p75_monthly <= max_monthly.",
                "skill_roi must contain 3 to 6 concrete items.",
                "compensation_trends must contain 4 to 6 chronological years.",
            ],
        )

        gateway_res = await self._ai_gateway.execute(
            db,
            user_id=user.id,
            feature=AIFeature.SALARY_INTELLIGENCE,
            prompt_spec=prompt_spec,
            response_schema=SalaryIntelligenceLLMOutput,
            billable=True,
        )
        out = gateway_res.data
        sorted_band = sorted(
            [out.min_monthly, out.median_monthly, out.p75_monthly, out.max_monthly]
        )
        now = datetime.now(UTC)

        report = SalaryReport(
            id=uuid.uuid4(),
            user_id=user.id,
            role_title=payload.role_title.strip(),
            seniority_level=payload.seniority_level.value,
            location=payload.location.strip(),
            language=payload.language.value,
            currency="VND",
            min_monthly=sorted_band[0],
            median_monthly=sorted_band[1],
            p75_monthly=sorted_band[2],
            max_monthly=sorted_band[3],
            market_summary=out.market_summary,
            promotion_forecast=out.promotion_forecast.model_dump(mode="json"),
            compensation_trends=[t.model_dump(mode="json") for t in out.compensation_trends],
            negotiation_tips=out.negotiation_tips,
            model_used=gateway_res.model,
            created_at=now,
        )
        db.add(report)
        await db.flush()

        roi_rows: list[SkillROIItem] = []
        for item in out.skill_roi:
            row = SkillROIItem(
                id=uuid.uuid4(),
                report_id=report.id,
                skill_name=item.skill_name,
                estimated_uplift_pct=item.estimated_uplift_pct,
                estimated_uplift_monthly=item.estimated_uplift_monthly,
                learning_months=item.learning_months,
                demand_score=item.demand_score,
                rationale=item.rationale,
            )
            db.add(row)
            roi_rows.append(row)

        await AuditService.log_event(
            db,
            action="salary.report_generated",
            resource_type="salary_report",
            user_id=user.id,
            resource_id=report.id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={
                "role_title": report.role_title,
                "seniority_level": report.seniority_level,
                "median_monthly": report.median_monthly,
            },
        )
        from app.modules.analytics.service import AnalyticsService

        await AnalyticsService.track_event(
            db,
            user_id=user.id,
            event_name="SalaryBenchmarkGenerated",
            context="salary",
            metadata={"report_id": str(report.id), "role_title": report.role_title},
        )
        await db.commit()
        return self._map_report(
            report,
            roi_rows,
            include_executive=entitlements.executive_salary_forecast,
        )

    async def list_reports(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
    ) -> list[SalaryReportResponse]:
        _, entitlements = await get_user_tier_and_entitlements(db, user_id)
        reports_res = await db.scalars(
            select(SalaryReport)
            .where(SalaryReport.user_id == user_id)
            .order_by(SalaryReport.created_at.desc())
            .limit(15)
        )
        reports = list(reports_res.all() if reports_res is not None else [])
        if not reports:
            return []

        report_ids = [r.id for r in reports]
        roi_res = await db.scalars(
            select(SkillROIItem).where(SkillROIItem.report_id.in_(report_ids))
        )
        roi_by_report: dict[uuid.UUID, list[SkillROIItem]] = {}
        for item in roi_res.all() if roi_res is not None else []:
            roi_by_report.setdefault(item.report_id, []).append(item)

        return [
            self._map_report(
                r,
                roi_by_report.get(r.id, []),
                include_executive=entitlements.executive_salary_forecast,
            )
            for r in reports
        ]

    async def get_report(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
        report_id: uuid.UUID,
    ) -> SalaryReportResponse:
        _, entitlements = await get_user_tier_and_entitlements(db, user_id)
        report = await db.scalar(
            select(SalaryReport).where(
                SalaryReport.id == report_id,
                SalaryReport.user_id == user_id,
            )
        )
        if report is None:
            raise AppException(
                code="SALARY_REPORT_NOT_FOUND",
                message="Salary report not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        roi_res = await db.scalars(select(SkillROIItem).where(SkillROIItem.report_id == report.id))
        return self._map_report(
            report,
            list(roi_res.all() if roi_res is not None else []),
            include_executive=entitlements.executive_salary_forecast,
        )

    @staticmethod
    def _map_report(
        report: SalaryReport,
        roi_rows: list[SkillROIItem],
        *,
        include_executive: bool = True,
    ) -> SalaryReportResponse:
        return SalaryReportResponse(
            report_id=report.id,
            role_title=report.role_title,
            seniority_level=SeniorityLevel(report.seniority_level),
            location=report.location,
            language=OutputLanguage(report.language if report.language in ("vi", "en") else "vi"),
            currency=report.currency,
            min_monthly=report.min_monthly,
            median_monthly=report.median_monthly,
            p75_monthly=report.p75_monthly,
            max_monthly=report.max_monthly,
            market_summary=report.market_summary,
            skill_roi=[
                SkillROISchema(
                    skill_name=item.skill_name,
                    estimated_uplift_pct=item.estimated_uplift_pct,
                    estimated_uplift_monthly=item.estimated_uplift_monthly,
                    learning_months=item.learning_months,
                    demand_score=item.demand_score,
                    rationale=item.rationale,
                )
                for item in roi_rows
            ],
            promotion_forecast=(
                PromotionForecastSchema.model_validate(report.promotion_forecast)
                if include_executive
                else None
            ),
            compensation_trends=[
                CompensationTrendPoint.model_validate(p) for p in report.compensation_trends
            ],
            negotiation_tips=list(report.negotiation_tips or []) if include_executive else [],
            executive_locked=not include_executive,
            model_used=report.model_used,
            created_at=report.created_at,
        )
