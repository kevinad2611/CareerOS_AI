import uuid
from unittest.mock import AsyncMock, MagicMock

from app.modules.audit.models import AuditLog
from app.modules.audit.service import AuditService


async def test_audit_service_logs_and_redacts_sensitive_metadata() -> None:
    db = MagicMock()
    db.add = MagicMock()
    db.flush = AsyncMock()

    user_id = uuid.uuid4()
    resource_id = uuid.uuid4()

    entry = await AuditService.log_event(
        db,
        action="payment.succeeded",
        resource_type="payment",
        user_id=user_id,
        resource_id=resource_id,
        ip_address="127.0.0.1",
        user_agent="pytest-agent",
        metadata={
            "gateway": "vnpay",
            "amount": 99000,
            "access_token": "super-secret-jwt",
            "nested": {"api_key": "sk-live-123", "status": "ok"},
        },
    )

    assert isinstance(entry, AuditLog)
    assert entry.action == "payment.succeeded"
    assert entry.user_id == user_id
    assert entry.resource_id == resource_id
    assert entry.event_metadata["gateway"] == "vnpay"
    assert entry.event_metadata["access_token"] == "[REDACTED]"
    assert entry.event_metadata["nested"]["api_key"] == "[REDACTED]"
    assert entry.event_metadata["nested"]["status"] == "ok"
    db.add.assert_called_once_with(entry)
    db.flush.assert_awaited_once()
