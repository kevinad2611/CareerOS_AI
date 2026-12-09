import uuid
from typing import Any

from sqlalchemy import CheckConstraint, ForeignKey, Index, SmallInteger, String, text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base, CreatedAtMixin, TimestampMixin, UUIDPrimaryKeyMixin


class CareerRoadmap(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "career_roadmaps"
    __table_args__ = (Index("idx_career_roadmaps_user_created", "user_id", "created_at"),)

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    resume_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("resumes.id", ondelete="SET NULL"),
        nullable=True,
    )
    current_role: Mapped[str] = mapped_column(String(120), nullable=False)
    target_role: Mapped[str] = mapped_column(String(120), nullable=False)
    duration_months: Mapped[int] = mapped_column(
        SmallInteger,
        nullable=False,
        default=12,
        server_default=text("12"),
    )
    roadmap: Mapped[list[Any]] = mapped_column(JSONB, nullable=False)
    certification_suggestions: Mapped[list[Any]] = mapped_column(
        JSONB,
        nullable=False,
        default=list,
        server_default=text("'[]'::jsonb"),
    )
    model_used: Mapped[str] = mapped_column(String(64), nullable=False)


class SkillGap(UUIDPrimaryKeyMixin, CreatedAtMixin, Base):
    __tablename__ = "skill_gaps"
    __table_args__ = (
        CheckConstraint("readiness_score BETWEEN 0 AND 100", name="ck_skill_gaps_readiness_score"),
        Index("idx_skill_gaps_user_created", "user_id", "created_at"),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    roadmap_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("career_roadmaps.id", ondelete="SET NULL"),
        nullable=True,
    )
    current_role: Mapped[str] = mapped_column(String(120), nullable=False)
    target_role: Mapped[str] = mapped_column(String(120), nullable=False)
    readiness_score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    matched_skills: Mapped[list[Any]] = mapped_column(
        JSONB,
        nullable=False,
        default=list,
        server_default=text("'[]'::jsonb"),
    )
    missing_skills: Mapped[list[Any]] = mapped_column(
        JSONB,
        nullable=False,
        default=list,
        server_default=text("'[]'::jsonb"),
    )
    certification_suggestions: Mapped[list[Any]] = mapped_column(
        JSONB,
        nullable=False,
        default=list,
        server_default=text("'[]'::jsonb"),
    )
    model_used: Mapped[str] = mapped_column(String(64), nullable=False)
