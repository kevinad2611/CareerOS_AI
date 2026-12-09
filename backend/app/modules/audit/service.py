import uuid
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.audit.models import AuditLog

_SENSITIVE_KEY_TOKENS = (
    "password",
    "token",
    "secret",
    "api_key",
    "apikey",
    "authorization",
    "card_number",
    "cvv",
)


def _sanitize_metadata(metadata: dict[str, Any] | None) -> dict[str, Any]:
    if not metadata:
        return {}
    sanitized: dict[str, Any] = {}
    for key, value in metadata.items():
        lowered = key.lower()
        if any(token in lowered for token in _SENSITIVE_KEY_TOKENS):
            sanitized[key] = "[REDACTED]"
        elif isinstance(value, dict):
            sanitized[key] = _sanitize_metadata(value)
        else:
            sanitized[key] = value
    return sanitized


class AuditService:
    """Shared audit logging service for security-sensitive operations."""

    @staticmethod
    async def log_event(
        db: AsyncSession,
        *,
        action: str,
        resource_type: str,
        user_id: uuid.UUID | None = None,
        resource_id: uuid.UUID | None = None,
        ip_address: str | None = None,
        user_agent: str | None = None,
        metadata: dict[str, Any] | None = None,
    ) -> AuditLog:
        entry = AuditLog(
            user_id=user_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            ip_address=ip_address,
            user_agent=user_agent[:300] if user_agent else None,
            event_metadata=_sanitize_metadata(metadata),
        )
        db.add(entry)
        await db.flush()
        return entry
