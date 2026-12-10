import uuid
from collections.abc import AsyncGenerator
from datetime import datetime
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from sqlalchemy import DateTime, func, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from app.core.config import get_settings


def normalize_async_database_url(raw_url: str) -> tuple[str, dict[str, Any]]:
    """Normalize Cloud Postgres URLs (e.g. Supabase) for SQLAlchemy + asyncpg."""
    url = raw_url.strip()
    if url.startswith("postgres://"):
        url = "postgresql+asyncpg://" + url[len("postgres://") :]
    elif url.startswith("postgresql://"):
        url = "postgresql+asyncpg://" + url[len("postgresql://") :]

    parts = urlsplit(url)
    query_pairs = parse_qsl(parts.query, keep_blank_values=True)
    connect_args: dict[str, Any] = {}
    filtered_pairs: list[tuple[str, str]] = []

    for key, value in query_pairs:
        if key.lower() == "sslmode":
            if value.lower() in ("require", "verify-ca", "verify-full"):
                connect_args["ssl"] = "require"
        else:
            filtered_pairs.append((key, value))

    host = (parts.hostname or "").lower()
    if "supabase.co" in host or "supabase.com" in host:
        connect_args.setdefault("ssl", "require")
        if parts.port == 6543:
            connect_args["statement_cache_size"] = 0

    normalized_url = urlunsplit(
        (parts.scheme, parts.netloc, parts.path, urlencode(filtered_pairs), parts.fragment)
    )
    return normalized_url, connect_args


class Base(DeclarativeBase):
    """Base declarative class for all CareerOS SQLAlchemy models."""


class UUIDPrimaryKeyMixin:
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        server_default=text("gen_random_uuid()"),
    )


class CreatedAtMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )


class TimestampMixin(CreatedAtMixin):
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )


settings = get_settings()
_normalized_db_url, _db_connect_args = normalize_async_database_url(settings.database_url)

engine: AsyncEngine = create_async_engine(
    _normalized_db_url,
    connect_args=_db_connect_args,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
    echo=settings.app_debug,
)

async_session_factory = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with async_session_factory() as session:
        try:
            yield session
        finally:
            await session.close()
