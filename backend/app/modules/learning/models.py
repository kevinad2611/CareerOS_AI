import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Index, Integer, SmallInteger, String, Text, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base, CreatedAtMixin, UUIDPrimaryKeyMixin


class LearningPlan(UUIDPrimaryKeyMixin, CreatedAtMixin, Base):
    __tablename__ = "learning_plans"
    __table_args__ = (Index("idx_learning_plans_user_created", "user_id", "created_at"),)

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    target_role: Mapped[str] = mapped_column(String(160), nullable=False)
    language: Mapped[str] = mapped_column(
        String(8),
        nullable=False,
        default="vi",
        server_default=text("'vi'"),
    )
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    model_used: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        default="gemini",
        server_default=text("'gemini'"),
    )


class LearningItem(UUIDPrimaryKeyMixin, CreatedAtMixin, Base):
    __tablename__ = "learning_items"
    __table_args__ = (Index("idx_learning_items_plan", "plan_id"),)

    plan_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("learning_plans.id", ondelete="CASCADE"),
        nullable=False,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    item_type: Mapped[str] = mapped_column(String(24), nullable=False)
    title: Mapped[str] = mapped_column(String(220), nullable=False)
    provider: Mapped[str] = mapped_column(String(80), nullable=False)
    target_skill: Mapped[str] = mapped_column(String(120), nullable=False)
    difficulty: Mapped[str] = mapped_column(String(24), nullable=False)
    estimated_hours: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    rationale: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(
        String(24),
        nullable=False,
        default="todo",
        server_default=text("'todo'"),
    )
    click_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0"),
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
