import uuid
from datetime import date
from typing import Any

from sqlalchemy import Date, ForeignKey, Index, SmallInteger, String, text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base, CreatedAtMixin, TimestampMixin, UUIDPrimaryKeyMixin


class CareerHealthScore(UUIDPrimaryKeyMixin, CreatedAtMixin, Base):
    __tablename__ = "career_health_scores"
    __table_args__ = (Index("idx_career_health_user_created", "user_id", "created_at"),)

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    health_score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    success_score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    health_breakdown: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    success_breakdown: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)


class CareerGoal(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "career_goals"
    __table_args__ = (Index("idx_career_goals_user_status", "user_id", "status"),)

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[str] = mapped_column(String(32), nullable=False)
    target_metric: Mapped[str | None] = mapped_column(String(120), nullable=True)
    target_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    progress_pct: Mapped[int] = mapped_column(
        SmallInteger,
        nullable=False,
        default=0,
        server_default=text("0"),
    )
    status: Mapped[str] = mapped_column(
        String(24),
        nullable=False,
        default="active",
        server_default=text("'active'"),
    )


class AnalyticsEvent(UUIDPrimaryKeyMixin, CreatedAtMixin, Base):
    __tablename__ = "analytics_events"
    __table_args__ = (
        Index("idx_analytics_events_user_month", "user_id", "event_month"),
        Index("idx_analytics_events_name_created", "event_name", "created_at"),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    event_name: Mapped[str] = mapped_column(String(64), nullable=False)
    session_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    context: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        default="platform",
        server_default=text("'platform'"),
    )
    event_metadata: Mapped[dict[str, Any]] = mapped_column(
        JSONB,
        nullable=False,
        default=dict,
        server_default=text("'{}'::jsonb"),
    )
    event_month: Mapped[str] = mapped_column(String(7), nullable=False)
