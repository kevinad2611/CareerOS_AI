import uuid
from datetime import UTC, datetime

from fastapi import status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.modules.ai_gateway.models import AIUsageLog
from app.modules.analytics.models import AnalyticsEvent, CareerGoal, CareerHealthScore
from app.modules.analytics.schemas import (
    AnalyticsOverviewResponse,
    CareerAlertItem,
    CareerGoalCreateRequest,
    CareerGoalResponse,
    CareerGoalUpdateRequest,
    GoalCategory,
    GoalStatus,
    HealthScoreBreakdown,
    MonthlyGrowthSessionPoint,
    SuccessScoreBreakdown,
)
from app.modules.auth.models import User
from app.modules.career.models import CareerRoadmap, SkillGap
from app.modules.interview.models import InterviewSession
from app.modules.learning.models import LearningItem
from app.modules.profile.service import ProfileService
from app.modules.resume.models import ResumeAnalysis
from app.modules.salary.models import SalaryReport
from app.modules.subscription.quota import (
    get_user_tier_and_entitlements,
    require_entitlement,
)
from app.modules.subscription.schemas import SubscriptionTier


class AnalyticsService:
    """Growth v2.1 Release 2.4 — Career Health Score, Success Score, Alerts & North Star Events."""

    @staticmethod
    async def track_event(
        db: AsyncSession,
        *,
        user_id: uuid.UUID,
        event_name: str,
        context: str = "platform",
        session_id: str | None = None,
        metadata: dict[str, object] | None = None,
    ) -> None:
        now = datetime.now(UTC)
        db.add(
            AnalyticsEvent(
                id=uuid.uuid4(),
                user_id=user_id,
                event_name=event_name[:64],
                session_id=session_id,
                context=context[:64],
                event_metadata=dict(metadata or {}),
                event_month=now.strftime("%Y-%m"),
                created_at=now,
            )
        )
        await db.flush()

    @classmethod
    async def get_overview(
        cls,
        db: AsyncSession,
        user: User,
    ) -> AnalyticsOverviewResponse:
        now = datetime.now(UTC)
        current_month = now.strftime("%Y-%m")
        _, entitlements = await get_user_tier_and_entitlements(db, user.id)
        can_full_analytics = bool(entitlements.career_analytics_full)

        profile = await ProfileService.get_full_profile(db, user)
        latest_analysis = await db.scalar(
            select(ResumeAnalysis)
            .where(ResumeAnalysis.user_id == user.id)
            .order_by(ResumeAnalysis.created_at.desc())
            .limit(1)
        )
        latest_roadmap = await db.scalar(
            select(CareerRoadmap)
            .where(CareerRoadmap.user_id == user.id)
            .order_by(CareerRoadmap.created_at.desc())
            .limit(1)
        )
        latest_gap = await db.scalar(
            select(SkillGap)
            .where(SkillGap.user_id == user.id)
            .order_by(SkillGap.created_at.desc())
            .limit(1)
        )
        latest_interview = await db.scalar(
            select(InterviewSession)
            .where(
                InterviewSession.user_id == user.id,
                InterviewSession.overall_score.is_not(None),
                InterviewSession.deleted_at.is_(None),
            )
            .order_by(InterviewSession.completed_at.desc())
            .limit(1)
        )
        latest_salary = await db.scalar(
            select(SalaryReport)
            .where(SalaryReport.user_id == user.id)
            .order_by(SalaryReport.created_at.desc())
            .limit(1)
        )

        learning_res = await db.scalars(select(LearningItem).where(LearningItem.user_id == user.id))
        learning_items = list(learning_res.all() if learning_res is not None else [])
        goals_res = await db.scalars(
            select(CareerGoal)
            .where(CareerGoal.user_id == user.id)
            .order_by(CareerGoal.created_at.desc())
        )
        goal_rows = list(goals_res.all() if goals_res is not None else [])

        # 1. Career Health Score (Operational metric — 5 pillars)
        resume_score = int(latest_analysis.ats_score) if latest_analysis is not None else 0
        skill_bonus = min(100, int(profile.completeness_score) + min(20, len(profile.skills) * 2))
        cert_score = min(100, len(profile.certifications) * 35)
        interview_score = (
            int(latest_interview.overall_score)
            if latest_interview is not None and latest_interview.overall_score is not None
            else 0
        )
        roadmap_steps = latest_roadmap.roadmap if latest_roadmap is not None else []
        completed_steps = sum(
            1 for step in roadmap_steps if isinstance(step, dict) and step.get("completed")
        )
        career_progress_score = (
            round((completed_steps / len(roadmap_steps)) * 100) if roadmap_steps else 0
        )

        health_breakdown = HealthScoreBreakdown(
            resume=resume_score,
            skills=skill_bonus,
            certifications=cert_score,
            interview_readiness=interview_score,
            career_progress=career_progress_score,
        )
        health_score = round(
            resume_score * 0.25
            + skill_bonus * 0.20
            + cert_score * 0.15
            + interview_score * 0.20
            + career_progress_score * 0.20
        )

        # 2. Career Success Score (Outcome metric — 4 pillars)
        income_goals = [g for g in goal_rows if g.category == GoalCategory.INCOME.value]
        income_goal_avg = (
            round(sum(g.progress_pct for g in income_goals) / len(income_goals))
            if income_goals
            else (50 if latest_salary is not None else 0)
        )
        promo_goals = [g for g in goal_rows if g.category == GoalCategory.PROMOTION.value]
        gap_readiness = int(latest_gap.readiness_score) if latest_gap is not None else 0
        promo_score = (
            round((sum(g.progress_pct for g in promo_goals) / len(promo_goals) + gap_readiness) / 2)
            if promo_goals
            else gap_readiness
        )
        completed_learning = sum(1 for item in learning_items if item.status == "completed")
        learning_score = (
            round((completed_learning / len(learning_items)) * 100)
            if learning_items
            else min(100, len(profile.certifications) * 30)
        )
        interview_success_score = interview_score

        success_breakdown = SuccessScoreBreakdown(
            income_growth=min(100, max(0, income_goal_avg)),
            promotion_readiness=min(100, max(0, promo_score)),
            learning_achievement=min(100, max(0, learning_score)),
            interview_success=min(100, max(0, interview_success_score)),
        )
        success_score = round(
            (
                success_breakdown.income_growth
                + success_breakdown.promotion_readiness
                + success_breakdown.learning_achievement
                + success_breakdown.interview_success
            )
            / 4
        )

        # Persist health snapshot
        db.add(
            CareerHealthScore(
                id=uuid.uuid4(),
                user_id=user.id,
                health_score=health_score,
                success_score=success_score,
                health_breakdown=health_breakdown.model_dump(mode="json"),
                success_breakdown=success_breakdown.model_dump(mode="json"),
                created_at=now,
            )
        )

        # 3. North Star Metric: Monthly Career Growth Sessions (analytics_events + billable AI logs)
        event_count = int(
            await db.scalar(
                select(func.count(AnalyticsEvent.id)).where(
                    AnalyticsEvent.user_id == user.id,
                    AnalyticsEvent.event_month == current_month,
                )
            )
            or 0
        )
        ai_count = int(
            await db.scalar(
                select(func.count(AIUsageLog.id)).where(
                    AIUsageLog.user_id == user.id,
                    AIUsageLog.billing_month == current_month,
                    AIUsageLog.status == "succeeded",
                    AIUsageLog.billable.is_(True),
                )
            )
            or 0
        )
        monthly_growth_sessions = max(event_count, ai_count)

        # Build last 6 months series cleanly
        series_months: list[str] = []
        y, m = now.year, now.month
        for _ in range(6):
            series_months.append(f"{y:04d}-{m:02d}")
            m -= 1
            if m == 0:
                m = 12
                y -= 1
        series_months.reverse()

        ai_by_month_rows = (
            await db.execute(
                select(AIUsageLog.billing_month, func.count(AIUsageLog.id))
                .where(
                    AIUsageLog.user_id == user.id,
                    AIUsageLog.status == "succeeded",
                    AIUsageLog.billable.is_(True),
                    AIUsageLog.billing_month.in_(series_months),
                )
                .group_by(AIUsageLog.billing_month)
            )
        ).all()
        ai_map = {str(row[0]): int(row[1]) for row in ai_by_month_rows}
        ev_by_month_rows = (
            await db.execute(
                select(AnalyticsEvent.event_month, func.count(AnalyticsEvent.id))
                .where(
                    AnalyticsEvent.user_id == user.id,
                    AnalyticsEvent.event_month.in_(series_months),
                )
                .group_by(AnalyticsEvent.event_month)
            )
        ).all()
        ev_map = {str(row[0]): int(row[1]) for row in ev_by_month_rows}
        monthly_series = [
            MonthlyGrowthSessionPoint(
                month=mo,
                sessions=max(ai_map.get(mo, 0), ev_map.get(mo, 0)),
            )
            for mo in series_months
        ]

        # 4. Proactive Career Alerts (FR-404)
        alerts: list[CareerAlertItem] = []
        if resume_score == 0:
            alerts.append(
                CareerAlertItem(
                    code="NO_ATS_SCORE",
                    severity="high",
                    title_vi="Chưa có điểm ATS cho CV",
                    title_en="No ATS Resume Score yet",
                    description_vi=(
                        "Tải CV hoặc tạo CV chuẩn ATS để chấm điểm và tối ưu từ khóa tuyển dụng."
                    ),
                    description_en=(
                        "Upload or generate an ATS CV to benchmark keywords and structure."
                    ),
                    action_href="/resume",
                )
            )
        elif resume_score < 75:
            alerts.append(
                CareerAlertItem(
                    code="LOW_ATS_SCORE",
                    severity="warning",
                    title_vi=f"Điểm ATS hiện tại ({resume_score}/100) dưới ngưỡng 75",
                    title_en=f"Current ATS score ({resume_score}/100) is below 75",
                    description_vi=(
                        "Sử dụng tính năng Chấm điểm CV theo JD để bổ sung từ khóa còn thiếu."
                    ),
                    description_en=(
                        "Use CV-vs-JD Matching to close missing keywords and raise impact."
                    ),
                    action_href="/resume?tab=jd-match",
                )
            )
        if interview_score == 0:
            alerts.append(
                CareerAlertItem(
                    code="NO_MOCK_INTERVIEW",
                    severity="warning",
                    title_vi="Chưa hoàn thành phiên phỏng vấn mô phỏng nào",
                    title_en="No mock interview completed yet",
                    description_vi=(
                        "Luyện tập 1 phiên AI Interview Coach để đo điểm sẵn sàng phỏng vấn."
                    ),
                    description_en=(
                        "Complete one AI Interview Coach session to measure interview readiness."
                    ),
                    action_href="/interview",
                )
            )
        if latest_salary is None:
            alerts.append(
                CareerAlertItem(
                    code="NO_SALARY_BENCHMARK",
                    severity="info",
                    title_vi="Chưa khảo sát khung lương & Skill ROI",
                    title_en="Salary Benchmark & Skill ROI not generated yet",
                    description_vi=(
                        "Chạy Trí tuệ Lương để xem dải thu nhập thị trường và kỹ năng tăng lương."
                    ),
                    description_en=(
                        "Run Salary Intelligence to benchmark compensation and high-ROI skills."
                    ),
                    action_href="/salary",
                )
            )
        if not learning_items:
            alerts.append(
                CareerAlertItem(
                    code="NO_LEARNING_PLAN",
                    severity="info",
                    title_vi="Chưa khởi tạo Lộ trình học tập & Chứng chỉ",
                    title_en="No Learning & Certification plan yet",
                    description_vi=(
                        "Tạo danh sách khóa học & chứng chỉ từ Microsoft Learn, Coursera, AWS."
                    ),
                    description_en=(
                        "Generate curated courses and certifications aligned with your skill gaps."
                    ),
                    action_href="/learning",
                )
            )

        await db.commit()
        if not can_full_analytics:
            return AnalyticsOverviewResponse(
                health_score=health_score,
                success_score=None,
                health_breakdown=health_breakdown,
                success_breakdown=None,
                monthly_growth_sessions=monthly_growth_sessions,
                monthly_series=monthly_series,
                alerts=[],
                goals=[],
                analytics_full_locked=True,
                calculated_at=now,
            )
        return AnalyticsOverviewResponse(
            health_score=health_score,
            success_score=success_score,
            health_breakdown=health_breakdown,
            success_breakdown=success_breakdown,
            monthly_growth_sessions=monthly_growth_sessions,
            monthly_series=monthly_series,
            alerts=alerts,
            goals=[cls._map_goal(g) for g in goal_rows],
            analytics_full_locked=False,
            calculated_at=now,
        )

    @classmethod
    async def create_goal(
        cls,
        db: AsyncSession,
        user: User,
        payload: CareerGoalCreateRequest,
    ) -> CareerGoalResponse:
        await require_entitlement(
            db,
            user.id,
            flag="career_analytics_full",
            required_tier=SubscriptionTier.MONTHLY_PREMIUM,
            message=(
                "Quản lý Mục tiêu Sự nghiệp (Career Goals) yêu cầu Gói Premium Tháng "
                "(99.000 VNĐ/30 ngày) hoặc Professional (299.000 VNĐ/30 ngày)."
            ),
        )
        now = datetime.now(UTC)
        goal = CareerGoal(
            id=uuid.uuid4(),
            user_id=user.id,
            title=payload.title.strip(),
            category=payload.category.value,
            target_metric=payload.target_metric.strip() if payload.target_metric else None,
            target_date=payload.target_date,
            progress_pct=payload.progress_pct,
            status="completed" if payload.progress_pct >= 100 else "active",
            created_at=now,
            updated_at=now,
        )
        db.add(goal)
        await cls.track_event(
            db,
            user_id=user.id,
            event_name="CareerGoalCreated",
            context="analytics",
            metadata={"category": goal.category},
        )
        await db.commit()
        return cls._map_goal(goal)

    @classmethod
    async def update_goal(
        cls,
        db: AsyncSession,
        user: User,
        goal_id: uuid.UUID,
        payload: CareerGoalUpdateRequest,
    ) -> CareerGoalResponse:
        await require_entitlement(
            db,
            user.id,
            flag="career_analytics_full",
            required_tier=SubscriptionTier.MONTHLY_PREMIUM,
            message=(
                "Cập nhật Mục tiêu Sự nghiệp yêu cầu Gói Premium Tháng "
                "(99.000 VNĐ/30 ngày) hoặc Professional (299.000 VNĐ/30 ngày)."
            ),
        )
        goal = await db.scalar(
            select(CareerGoal).where(CareerGoal.id == goal_id, CareerGoal.user_id == user.id)
        )
        if goal is None:
            raise AppException(
                code="CAREER_GOAL_NOT_FOUND",
                message="Career goal not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        if payload.title is not None:
            goal.title = payload.title.strip()
        if payload.target_metric is not None:
            goal.target_metric = payload.target_metric.strip() or None
        if payload.target_date is not None:
            goal.target_date = payload.target_date
        if payload.progress_pct is not None:
            goal.progress_pct = payload.progress_pct
            if payload.progress_pct >= 100:
                goal.status = GoalStatus.COMPLETED.value
        if payload.status is not None:
            goal.status = payload.status.value
        goal.updated_at = datetime.now(UTC)
        await db.commit()
        return cls._map_goal(goal)

    @staticmethod
    async def delete_goal(
        db: AsyncSession,
        user: User,
        goal_id: uuid.UUID,
    ) -> None:
        await require_entitlement(
            db,
            user.id,
            flag="career_analytics_full",
            required_tier=SubscriptionTier.MONTHLY_PREMIUM,
            message=(
                "Quản lý Mục tiêu Sự nghiệp yêu cầu Gói Premium Tháng "
                "(99.000 VNĐ/30 ngày) hoặc Professional (299.000 VNĐ/30 ngày)."
            ),
        )
        goal = await db.scalar(
            select(CareerGoal).where(CareerGoal.id == goal_id, CareerGoal.user_id == user.id)
        )
        if goal is None:
            raise AppException(
                code="CAREER_GOAL_NOT_FOUND",
                message="Career goal not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        await db.delete(goal)
        await db.commit()

    @staticmethod
    def _map_goal(row: CareerGoal) -> CareerGoalResponse:
        return CareerGoalResponse(
            goal_id=row.id,
            title=row.title,
            category=GoalCategory(row.category),
            target_metric=row.target_metric,
            target_date=row.target_date,
            progress_pct=row.progress_pct,
            status=GoalStatus(row.status),
            created_at=row.created_at,
            updated_at=row.updated_at,
        )
