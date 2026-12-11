import secrets
import uuid
from datetime import UTC, datetime, timedelta

from fastapi import status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.exceptions import AppException
from app.modules.audit.service import AuditService
from app.modules.auth.models import User
from app.modules.referral.models import Referral, ReferralAccount
from app.modules.referral.schemas import (
    ApplyReferralResponse,
    ReferralDashboardResponse,
    ReferralHistoryItem,
)
from app.modules.subscription.models import Subscription
from app.modules.subscription.service import SubscriptionService

REFERRER_PREMIUM_DAYS = 7
REFERRER_BONUS_CREDITS = 5
REFEREE_BONUS_CREDITS = 3


def _generate_referral_code() -> str:
    return f"CAREER-{secrets.token_hex(3).upper()}"


class ReferralService:
    """Growth v2.1 Release 2.5 — Viral Referral & Reward Program."""

    @classmethod
    async def ensure_account(cls, db: AsyncSession, user_id: uuid.UUID) -> ReferralAccount:
        existing = await db.scalar(
            select(ReferralAccount).where(ReferralAccount.user_id == user_id)
        )
        if existing is not None:
            return existing

        code = _generate_referral_code()
        for _ in range(5):
            conflict = await db.scalar(
                select(ReferralAccount.id).where(ReferralAccount.referral_code == code)
            )
            if conflict is None:
                break
            code = _generate_referral_code()

        account = ReferralAccount(
            id=uuid.uuid4(),
            user_id=user_id,
            referral_code=code,
            total_referrals=0,
            total_premium_days_earned=0,
            total_bonus_credits_earned=0,
            created_at=datetime.now(UTC),
        )
        db.add(account)
        await db.flush()
        return account

    @classmethod
    async def get_dashboard(
        cls,
        db: AsyncSession,
        user: User,
    ) -> ReferralDashboardResponse:
        account = await cls.ensure_account(db, user.id)
        already_referred = await db.scalar(
            select(Referral.id).where(Referral.referee_user_id == user.id)
        )

        rows_res = await db.scalars(
            select(Referral)
            .where(Referral.referrer_user_id == user.id)
            .order_by(Referral.created_at.desc())
            .limit(20)
        )
        rows = list(rows_res.all() if rows_res is not None else [])
        referee_ids = [r.referee_user_id for r in rows]
        name_map: dict[uuid.UUID, str] = {}
        if referee_ids:
            users_res = await db.scalars(select(User).where(User.id.in_(referee_ids)))
            for u in users_res.all() if users_res is not None else []:
                name_map[u.id] = u.full_name

        settings = get_settings()
        base_app_url = settings.app_public_url.rstrip("/")
        share_url = f"{base_app_url}/register?ref={account.referral_code}"

        await db.commit()
        return ReferralDashboardResponse(
            referral_code=account.referral_code,
            share_url=share_url,
            total_referrals=int(account.total_referrals or 0),
            total_premium_days_earned=int(account.total_premium_days_earned or 0),
            total_bonus_credits_earned=int(account.total_bonus_credits_earned or 0),
            has_applied_referral=already_referred is not None,
            history=[
                ReferralHistoryItem(
                    referral_id=r.id,
                    referee_name=name_map.get(r.referee_user_id, "CareerOS Member"),
                    status=r.status,
                    premium_days_earned=r.referrer_premium_days,
                    bonus_credits_earned=r.referrer_bonus_credits,
                    created_at=r.created_at,
                )
                for r in rows
            ],
        )

    @classmethod
    async def apply_referral_code(
        cls,
        db: AsyncSession,
        referee_user: User,
        raw_code: str,
        *,
        commit: bool = True,
    ) -> ApplyReferralResponse:
        code = raw_code.strip().upper()
        account = await db.scalar(
            select(ReferralAccount).where(ReferralAccount.referral_code == code)
        )
        if account is None:
            raise AppException(
                code="INVALID_REFERRAL_CODE",
                message="Referral code not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        if account.user_id == referee_user.id:
            raise AppException(
                code="SELF_REFERRAL_FORBIDDEN",
                message="You cannot apply your own referral code.",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        existing_ref = await db.scalar(
            select(Referral.id).where(Referral.referee_user_id == referee_user.id)
        )
        if existing_ref is not None:
            raise AppException(
                code="REFERRAL_ALREADY_APPLIED",
                message="A referral code has already been applied to your account.",
                status_code=status.HTTP_409_CONFLICT,
            )

        now = datetime.now(UTC)
        referral = Referral(
            id=uuid.uuid4(),
            referrer_user_id=account.user_id,
            referee_user_id=referee_user.id,
            referral_code=code,
            status="rewarded",
            referrer_premium_days=REFERRER_PREMIUM_DAYS,
            referrer_bonus_credits=REFERRER_BONUS_CREDITS,
            referee_bonus_credits=REFEREE_BONUS_CREDITS,
            created_at=now,
        )
        db.add(referral)

        account.total_referrals = int(account.total_referrals or 0) + 1
        account.total_premium_days_earned = (
            int(account.total_premium_days_earned or 0) + REFERRER_PREMIUM_DAYS
        )
        account.total_bonus_credits_earned = (
            int(account.total_bonus_credits_earned or 0) + REFERRER_BONUS_CREDITS
        )

        # Grant Referrer +7 Premium days & +5 bonus AI credits
        referrer_sub = await SubscriptionService.initialize_free_subscription(db, account.user_id)
        referrer_sub.bonus_ai_credits = (
            int(getattr(referrer_sub, "bonus_ai_credits", 0) or 0) + REFERRER_BONUS_CREDITS
        )
        base_expiry = (
            referrer_sub.expires_at
            if referrer_sub.expires_at is not None and referrer_sub.expires_at > now
            else now
        )
        if referrer_sub.plan != "premium":
            referrer_sub.plan = "premium"
            referrer_sub.billing_tier = "monthly_premium"
            referrer_sub.ai_quota_limit = None
            referrer_sub.started_at = now
        referrer_sub.expires_at = base_expiry + timedelta(days=REFERRER_PREMIUM_DAYS)
        referrer_sub.updated_at = now

        # Grant Referee +3 bonus AI credits
        referee_sub: Subscription = await SubscriptionService.initialize_free_subscription(
            db, referee_user.id
        )
        referee_sub.bonus_ai_credits = (
            int(getattr(referee_sub, "bonus_ai_credits", 0) or 0) + REFEREE_BONUS_CREDITS
        )
        referee_sub.updated_at = now

        await AuditService.log_event(
            db,
            action="referral.rewarded",
            resource_type="referral",
            user_id=referee_user.id,
            resource_id=referral.id,
            metadata={
                "referrer_user_id": str(account.user_id),
                "referral_code": code,
                "referrer_days": REFERRER_PREMIUM_DAYS,
                "referee_credits": REFEREE_BONUS_CREDITS,
            },
        )
        from app.modules.analytics.service import AnalyticsService

        await AnalyticsService.track_event(
            db,
            user_id=account.user_id,
            event_name="ReferralConverted",
            context="referral",
            metadata={"referee_user_id": str(referee_user.id), "code": code},
        )
        if commit:
            await db.commit()

        return ApplyReferralResponse(
            applied=True,
            referral_code=code,
            referee_bonus_credits=REFEREE_BONUS_CREDITS,
            message=(
                f"Áp dụng mã thành công! Bạn nhận +{REFEREE_BONUS_CREDITS} lượt AI thưởng "
                f"và người giới thiệu nhận +{REFERRER_PREMIUM_DAYS} ngày Premium."
            ),
        )
