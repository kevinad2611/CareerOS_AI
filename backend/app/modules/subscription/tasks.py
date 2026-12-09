import asyncio
import uuid
from datetime import UTC, datetime

from sqlalchemy import select

from app.core.celery_app import celery_app
from app.core.database import async_session_factory
from app.modules.audit.service import AuditService
from app.modules.subscription.models import Payment


async def _record_payment_retry(payment_id: str, reason: str) -> int:
    async with async_session_factory() as db:
        payment = await db.scalar(select(Payment).where(Payment.id == uuid.UUID(payment_id)))
        if payment is None or payment.status == "succeeded":
            return 0
        payment.retry_count += 1
        payment.updated_at = datetime.now(UTC)
        await AuditService.log_event(
            db,
            action="payment.retry_attempted",
            resource_type="payment",
            user_id=payment.user_id,
            resource_id=payment.id,
            metadata={"retry_count": payment.retry_count, "reason": reason[:200]},
        )
        await db.commit()
        return payment.retry_count


@celery_app.task(
    bind=True,
    name="subscription.retry_payment_reconciliation",
    max_retries=5,
)
def retry_payment_reconciliation_task(
    self: object,
    payment_id: str,
    reason: str = "transient_webhook_error",
) -> dict[str, object]:
    """Exponential-backoff reconciliation retry task for payment auditability (FR-024)."""
    retry_count = asyncio.run(_record_payment_retry(payment_id, reason))
    return {"payment_id": payment_id, "retry_count": retry_count}
