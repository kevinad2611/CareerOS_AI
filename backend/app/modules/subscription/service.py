import uuid
from datetime import UTC, datetime, timedelta

from fastapi import status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.exceptions import AppException
from app.modules.audit.service import AuditService
from app.modules.auth.models import User
from app.modules.subscription.gateways.momo import (
    create_momo_checkout_url,
    verify_momo_ipn_signature,
)
from app.modules.subscription.gateways.vnpay import (
    build_vnpay_checkout_url,
    verify_vnpay_signature,
)
from app.modules.subscription.models import Payment, Subscription
from app.modules.subscription.quota import count_monthly_ai_usage, current_billing_month_utc
from app.modules.subscription.schemas import (
    CheckoutRequest,
    CheckoutResponse,
    MomoWebhookPayload,
    PaymentGateway,
    PaymentHistoryItem,
    SubscriptionPlan,
    SubscriptionStatusResponse,
    WebhookAckResponse,
)

PREMIUM_DURATION_DAYS = 30


class SubscriptionService:
    """Public service interface for SF-06 Subscription Management & Billing."""

    @staticmethod
    async def initialize_free_subscription(
        db: AsyncSession,
        user_id: uuid.UUID,
    ) -> Subscription:
        existing = await db.scalar(select(Subscription).where(Subscription.user_id == user_id))
        if existing is not None:
            return existing

        settings = get_settings()
        now = datetime.now(UTC)
        subscription = Subscription(
            id=uuid.uuid4(),
            user_id=user_id,
            plan="free",
            status="active",
            ai_quota_limit=settings.free_monthly_ai_quota,
            started_at=now,
            created_at=now,
            updated_at=now,
        )
        db.add(subscription)
        await db.flush()
        return subscription

    @staticmethod
    async def get_user_plan(db: AsyncSession, user_id: uuid.UUID) -> str:
        now = datetime.now(UTC)
        subscription = await db.scalar(select(Subscription).where(Subscription.user_id == user_id))
        if subscription is None or subscription.status != "active":
            return "free"
        if subscription.plan == "premium" and (
            subscription.expires_at is None or subscription.expires_at > now
        ):
            return "premium"
        return "free"

    @classmethod
    async def get_subscription_status(
        cls,
        db: AsyncSession,
        user_id: uuid.UUID,
    ) -> SubscriptionStatusResponse:
        settings = get_settings()
        subscription = await cls.initialize_free_subscription(db, user_id)
        now = datetime.now(UTC)

        if (
            subscription.plan == "premium"
            and subscription.expires_at is not None
            and subscription.expires_at <= now
        ):
            subscription.plan = "free"
            subscription.status = "active"
            subscription.ai_quota_limit = settings.free_monthly_ai_quota
            subscription.updated_at = now
            await db.commit()

        billing_month = current_billing_month_utc()
        used = await count_monthly_ai_usage(db, user_id, billing_month)

        is_premium = subscription.plan == "premium" and subscription.status == "active"
        is_unlimited = is_premium or settings.is_ai_quota_bypassed
        limit = (
            None
            if is_unlimited
            else (subscription.ai_quota_limit or settings.free_monthly_ai_quota)
        )
        remaining = None if limit is None else max(0, limit - used)

        payment_rows = (
            await db.scalars(
                select(Payment)
                .where(Payment.user_id == user_id)
                .order_by(Payment.created_at.desc())
                .limit(10)
            )
        ).all()

        return SubscriptionStatusResponse(
            plan=SubscriptionPlan(subscription.plan),
            status=subscription.status,
            ai_quota_limit=limit,
            ai_quota_used=used,
            ai_quota_remaining=remaining,
            billing_cycle_month=billing_month,
            started_at=subscription.started_at,
            expires_at=subscription.expires_at,
            recent_payments=[
                PaymentHistoryItem(
                    payment_id=p.id,
                    gateway=p.gateway,
                    amount=p.amount,
                    currency=p.currency,
                    status=p.status,
                    paid_at=p.paid_at,
                    created_at=p.created_at,
                )
                for p in payment_rows
            ],
        )

    @classmethod
    async def create_checkout(
        cls,
        db: AsyncSession,
        user: User,
        payload: CheckoutRequest,
        *,
        ip_address: str | None = None,
        user_agent: str | None = None,
    ) -> CheckoutResponse:
        settings = get_settings()
        subscription = await cls.initialize_free_subscription(db, user.id)
        now = datetime.now(UTC)

        if (
            subscription.plan == "premium"
            and subscription.status == "active"
            and subscription.expires_at is not None
            and subscription.expires_at > now
        ):
            raise AppException(
                code="ALREADY_PREMIUM",
                message="Your account already has an active Premium subscription.",
                status_code=status.HTTP_409_CONFLICT,
            )

        payment_id = uuid.uuid4()
        idempotency_key = f"{payload.gateway.value}_{payment_id.hex}"
        amount = settings.premium_price_vnd

        payment = Payment(
            id=payment_id,
            user_id=user.id,
            subscription_id=subscription.id,
            gateway=payload.gateway.value,
            idempotency_key=idempotency_key,
            amount=amount,
            currency="VND",
            status="pending",
            retry_count=0,
            raw_payload={},
            created_at=now,
            updated_at=now,
        )
        db.add(payment)
        await db.flush()

        if payload.gateway == PaymentGateway.VNPAY:
            checkout_url = build_vnpay_checkout_url(
                tmn_code=settings.vnpay_tmn_code,
                hash_secret=settings.vnpay_hash_secret,
                payment_url=settings.vnpay_payment_url,
                txn_ref=idempotency_key,
                amount_vnd=amount,
                return_url=payload.return_url or settings.vnpay_return_url,
                ip_addr=ip_address or "127.0.0.1",
            )
        else:
            checkout_url = await create_momo_checkout_url(
                partner_code=settings.momo_partner_code,
                access_key=settings.momo_access_key,
                secret_key=settings.momo_secret_key,
                endpoint=settings.momo_endpoint,
                order_id=idempotency_key,
                request_id=str(payment_id),
                amount_vnd=amount,
                return_url=payload.return_url or settings.momo_return_url,
                ipn_url=settings.momo_ipn_url,
            )

        await AuditService.log_event(
            db,
            action="payment.checkout_created",
            resource_type="payment",
            user_id=user.id,
            resource_id=payment.id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={"gateway": payload.gateway.value, "amount": amount},
        )
        await db.commit()

        return CheckoutResponse(
            payment_id=payment.id,
            gateway=payload.gateway,
            amount=amount,
            currency="VND",
            checkout_url=checkout_url,
            expires_at=now + timedelta(minutes=15),
        )

    @classmethod
    async def handle_vnpay_webhook(
        cls,
        db: AsyncSession,
        params: dict[str, str],
        *,
        ip_address: str | None = None,
    ) -> WebhookAckResponse:
        settings = get_settings()
        secret = settings.vnpay_hash_secret or "dev_vnpay_secret"
        if not verify_vnpay_signature(params, secret):
            raise AppException(
                code="INVALID_PAYMENT_SIGNATURE",
                message="Invalid VNPay HMAC-SHA512 signature.",
                status_code=status.HTTP_403_FORBIDDEN,
            )

        txn_ref = params.get("vnp_TxnRef", "")
        tx_id = params.get("vnp_TransactionNo", "") or txn_ref
        amount_vnd = int(params.get("vnp_Amount", "0")) // 100
        is_success = params.get("vnp_ResponseCode") == "00"

        return await cls._finalize_payment(
            db=db,
            idempotency_key=txn_ref,
            transaction_id=tx_id,
            amount_vnd=amount_vnd,
            is_success=is_success,
            raw_payload=dict(params),
            ip_address=ip_address,
        )

    @classmethod
    async def handle_momo_webhook(
        cls,
        db: AsyncSession,
        payload: MomoWebhookPayload,
        *,
        ip_address: str | None = None,
    ) -> WebhookAckResponse:
        settings = get_settings()
        secret = settings.momo_secret_key or "dev_momo_secret"
        raw = payload.model_dump(mode="json")
        if not verify_momo_ipn_signature(
            payload=raw,
            access_key=settings.momo_access_key,
            secret_key=secret,
        ):
            raise AppException(
                code="INVALID_PAYMENT_SIGNATURE",
                message="Invalid MoMo HMAC-SHA256 signature.",
                status_code=status.HTTP_403_FORBIDDEN,
            )

        return await cls._finalize_payment(
            db=db,
            idempotency_key=payload.orderId,
            transaction_id=str(payload.transId),
            amount_vnd=payload.amount,
            is_success=payload.resultCode == 0,
            raw_payload=raw,
            ip_address=ip_address,
        )

    @classmethod
    async def _finalize_payment(
        cls,
        *,
        db: AsyncSession,
        idempotency_key: str,
        transaction_id: str,
        amount_vnd: int,
        is_success: bool,
        raw_payload: dict[str, object],
        ip_address: str | None = None,
    ) -> WebhookAckResponse:
        payment = await db.scalar(
            select(Payment)
            .where(Payment.idempotency_key == idempotency_key)
            .with_for_update()
        )
        if payment is None:
            raise AppException(
                code="PAYMENT_NOT_FOUND",
                message="Payment transaction reference not found.",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        if payment.status == "succeeded":
            return WebhookAckResponse(received=True, idempotent=True, payment_status="succeeded")

        if amount_vnd != payment.amount:
            raise AppException(
                code="AMOUNT_MISMATCH",
                message="Webhook amount does not match expected order amount.",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        now = datetime.now(UTC)
        payment.transaction_id = transaction_id
        payment.raw_payload = raw_payload
        payment.updated_at = now

        if not is_success:
            payment.status = "failed"
            await AuditService.log_event(
                db,
                action="payment.failed",
                resource_type="payment",
                user_id=payment.user_id,
                resource_id=payment.id,
                ip_address=ip_address,
                metadata={"gateway": payment.gateway, "transaction_id": transaction_id},
            )
            await db.commit()
            return WebhookAckResponse(received=True, idempotent=False, payment_status="failed")

        payment.status = "succeeded"
        payment.paid_at = now

        subscription = await db.scalar(
            select(Subscription).where(Subscription.id == payment.subscription_id)
        )
        if subscription is not None:
            subscription.plan = "premium"
            subscription.status = "active"
            subscription.ai_quota_limit = None
            subscription.started_at = now
            subscription.expires_at = now + timedelta(days=PREMIUM_DURATION_DAYS)
            subscription.updated_at = now

        await AuditService.log_event(
            db,
            action="payment.succeeded",
            resource_type="payment",
            user_id=payment.user_id,
            resource_id=payment.id,
            ip_address=ip_address,
            metadata={
                "gateway": payment.gateway,
                "amount": payment.amount,
                "transaction_id": transaction_id,
            },
        )
        await AuditService.log_event(
            db,
            action="subscription.upgraded",
            resource_type="subscription",
            user_id=payment.user_id,
            resource_id=payment.subscription_id,
            ip_address=ip_address,
            metadata={"plan": "premium", "duration_days": PREMIUM_DURATION_DAYS},
        )
        await db.commit()
        return WebhookAckResponse(received=True, idempotent=False, payment_status="succeeded")
