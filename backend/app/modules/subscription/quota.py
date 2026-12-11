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


def current_billing_month_utc() -> str:
    return datetime.now(UTC).strftime("%Y-%m")


async def count_monthly_ai_usage(
    db: AsyncSession,
    user_id: uuid.UUID,
    billing_month: str | None = None,
) -> int:
    month = billing_month or current_billing_month_utc()
    count = await db.scalar(
        select(func.count(AIUsageLog.id)).where(
            AIUsageLog.user_id == user_id,
            AIUsageLog.billing_month == month,
            AIUsageLog.status == "succeeded",
        )
    )
    return int(count or 0)


async def enforce_ai_quota_for_user(db: AsyncSession, user_id: uuid.UUID) -> None:
    settings = get_settings()
    if settings.is_ai_quota_bypassed:
        return
    now = datetime.now(UTC)
    subscription = await db.scalar(
        select(Subscription).where(Subscription.user_id == user_id)
    )

    if (
        subscription is not None
        and subscription.plan == "premium"
        and subscription.status == "active"
        and (subscription.expires_at is None or subscription.expires_at > now)
    ):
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
                f"Free plan monthly AI quota ({limit}/{limit}) reached. "
                "Upgrade to Premium (99,000 VND/month) for unlimited AI requests."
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
