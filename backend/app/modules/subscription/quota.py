import uuid
from datetime import UTC, datetime
from typing import Annotated

from fastapi import Depends, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.core.exceptions import AppException
from app.core.security import AuthenticatedUser, get_current_user
from app.modules.ai_gateway.models import AIUsageLog
from app.modules.subscription.models import Subscription
from app.modules.subscription.schemas import EntitlementsSummary, SubscriptionTier


def current_billing_month_utc() -> str:
    return datetime.now(UTC).strftime("%Y-%m")


def resolve_active_tier(
    subscription: Subscription | None,
    *,
    now: datetime | None = None,
) -> SubscriptionTier:
    """Resolve effective active tier (`free` | `job_hunt_pass` | `monthly_premium`)."""
    if subscription is None or subscription.status != "active":
        return SubscriptionTier.FREE
    current_time = now or datetime.now(UTC)
    if subscription.plan != "premium":
        return SubscriptionTier.FREE
    if subscription.expires_at is not None and subscription.expires_at <= current_time:
        return SubscriptionTier.FREE

    raw_tier = getattr(subscription, "billing_tier", None)
    if raw_tier == SubscriptionTier.JOB_HUNT_PASS.value:
        return SubscriptionTier.JOB_HUNT_PASS
    return SubscriptionTier.MONTHLY_PREMIUM


def get_tier_entitlements(
    tier: SubscriptionTier,
    *,
    quota_bypassed: bool = False,
) -> EntitlementsSummary:
    if tier == SubscriptionTier.MONTHLY_PREMIUM:
        return EntitlementsSummary(
            unlimited_ai=True,
            bilingual_portfolio=True,
            custom_domain=True,
            portfolio_analytics=True,
            priority_ai_gateway=True,
            max_portfolios=2,
        )
    if tier == SubscriptionTier.JOB_HUNT_PASS:
        return EntitlementsSummary(
            unlimited_ai=True,
            bilingual_portfolio=False,
            custom_domain=False,
            portfolio_analytics=False,
            priority_ai_gateway=False,
            max_portfolios=1,
        )
    return EntitlementsSummary(
        unlimited_ai=quota_bypassed,
        bilingual_portfolio=False,
        custom_domain=False,
        portfolio_analytics=False,
        priority_ai_gateway=False,
        max_portfolios=1,
    )


async def get_user_tier_and_entitlements(
    db: AsyncSession,
    user_id: uuid.UUID,
) -> tuple[SubscriptionTier, EntitlementsSummary]:
    settings = get_settings()
    subscription = await db.scalar(select(Subscription).where(Subscription.user_id == user_id))
    tier = resolve_active_tier(subscription)
    entitlements = get_tier_entitlements(tier, quota_bypassed=settings.is_ai_quota_bypassed)
    return tier, entitlements


async def count_monthly_ai_usage(
    db: AsyncSession,
    user_id: uuid.UUID,
    billing_month: str | None = None,
) -> int:
    """Count real billable AI invocations succeeded in the given UTC billing month."""
    month = billing_month or current_billing_month_utc()
    count = await db.scalar(
        select(func.count(AIUsageLog.id)).where(
            AIUsageLog.user_id == user_id,
            AIUsageLog.billing_month == month,
            AIUsageLog.status == "succeeded",
            AIUsageLog.billable.is_(True),
        )
    )
    return int(count or 0)


async def enforce_ai_quota_for_user(db: AsyncSession, user_id: uuid.UUID) -> None:
    settings = get_settings()
    if settings.is_ai_quota_bypassed:
        return
    subscription = await db.scalar(
        select(Subscription).where(Subscription.user_id == user_id)
    )
    tier = resolve_active_tier(subscription)
    if tier in (SubscriptionTier.JOB_HUNT_PASS, SubscriptionTier.MONTHLY_PREMIUM):
        return

    limit = (
        subscription.ai_quota_limit
        if subscription is not None and subscription.ai_quota_limit is not None
        else settings.free_monthly_ai_quota
    )
    used = await count_monthly_ai_usage(db, user_id)
    if used >= limit:
        raise AppException(
            code="AI_QUOTA_EXCEEDED",
            message=(
                f"Bạn đã sử dụng hết {limit}/{limit} lượt AI miễn phí trong tháng này. "
                "Nâng cấp Gói Săn việc Ngắn hạn (49.000 VNĐ/14 ngày) hoặc Premium Tháng "
                "(99.000 VNĐ/30 ngày) để dùng AI không giới hạn."
            ),
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
        )


async def require_ai_quota(
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    from app.modules.auth.service import AuthService

    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    await enforce_ai_quota_for_user(db, user.id)
