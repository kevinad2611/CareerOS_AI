import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, ForeignKey, Index, SmallInteger, String, Text, text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base, CreatedAtMixin, TimestampMixin, UUIDPrimaryKeyMixin


class InterviewSession(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "interview_sessions"
    __table_args__ = (Index("idx_interview_sessions_user_created", "user_id", "created_at"),)

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    target_role: Mapped[str] = mapped_column(String(160), nullable=False)
    interview_type: Mapped[str] = mapped_column(String(32), nullable=False)
    difficulty: Mapped[str] = mapped_column(
        String(24),
        nullable=False,
        default="mid",
        server_default=text("'mid'"),
    )
    language: Mapped[str] = mapped_column(
        String(8),
        nullable=False,
        default="vi",
        server_default=text("'vi'"),
    )
    status: Mapped[str] = mapped_column(
        String(24),
        nullable=False,
        default="in_progress",
        server_default=text("'in_progress'"),
    )
    overall_score: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    improvement_plan: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    model_used: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        default="gpt-5",
        server_default=text("'gpt-5'"),
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class InterviewQuestion(UUIDPrimaryKeyMixin, CreatedAtMixin, Base):
    __tablename__ = "interview_questions"
    __table_args__ = (Index("idx_interview_questions_session", "session_id", "order_index"),)

    session_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("interview_sessions.id", ondelete="CASCADE"),
        nullable=False,
    )
    order_index: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    expected_competency: Mapped[str] = mapped_column(String(160), nullable=False)
    sample_outline: Mapped[str | None] = mapped_column(Text, nullable=True)


class InterviewAnswer(UUIDPrimaryKeyMixin, CreatedAtMixin, Base):
    __tablename__ = "interview_answers"
    __table_args__ = (Index("idx_interview_answers_session", "session_id"),)

    session_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("interview_sessions.id", ondelete="CASCADE"),
        nullable=False,
    )
    question_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("interview_questions.id", ondelete="CASCADE"),
        nullable=False,
    )
    answer_text: Mapped[str] = mapped_column(Text, nullable=False)
    input_mode: Mapped[str] = mapped_column(
        String(16),
        nullable=False,
        default="text",
        server_default=text("'text'"),
    )
    score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    rubric_scores: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    strengths: Mapped[list[str]] = mapped_column(JSONB, nullable=False)
    improvements: Mapped[list[str]] = mapped_column(JSONB, nullable=False)
    ideal_answer: Mapped[str] = mapped_column(Text, nullable=False)
    model_used: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        default="claude",
        server_default=text("'claude'"),
    )
