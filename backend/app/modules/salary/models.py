import uuid
from typing import Any

from sqlalchemy import ForeignKey, Index, Integer, SmallInteger, String, Text, text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base, CreatedAtMixin, UUIDPrimaryKeyMixin


class SalaryReport(UUIDPrimaryKeyMixin, CreatedAtMixin, Base):
    __tablename__ = "salary_reports"
    __table_args__ = (Index("idx_salary_reports_user_created", "user_id", "created_at"),)

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    role_title: Mapped[str] = mapped_column(String(160), nullable=False)
    seniority_level: Mapped[str] = mapped_column(String(32), nullable=False)
    location: Mapped[str] = mapped_column(String(120), nullable=False)
    language: Mapped[str] = mapped_column(
        String(8),
        nullable=False,
        default="vi",
        server_default=text("'vi'"),
    )
    currency: Mapped[str] = mapped_column(
        String(8),
        nullable=False,
        default="VND",
        server_default=text("'VND'"),
    )
    min_monthly: Mapped[int] = mapped_column(Integer, nullable=False)
    median_monthly: Mapped[int] = mapped_column(Integer, nullable=False)
    p75_monthly: Mapped[int] = mapped_column(Integer, nullable=False)
    max_monthly: Mapped[int] = mapped_column(Integer, nullable=False)
    market_summary: Mapped[str] = mapped_column(Text, nullable=False)
    promotion_forecast: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    compensation_trends: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, nullable=False)
    negotiation_tips: Mapped[list[str]] = mapped_column(JSONB, nullable=False)
    model_used: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        default="gemini",
        server_default=text("'gemini'"),
    )


class SkillROIItem(UUIDPrimaryKeyMixin, CreatedAtMixin, Base):
    __tablename__ = "skill_roi_items"
    __table_args__ = (Index("idx_skill_roi_report", "report_id"),)

    report_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("salary_reports.id", ondelete="CASCADE"),
        nullable=False,
    )
    skill_name: Mapped[str] = mapped_column(String(120), nullable=False)
    estimated_uplift_pct: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    estimated_uplift_monthly: Mapped[int] = mapped_column(Integer, nullable=False)
    learning_months: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    demand_score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    rationale: Mapped[str] = mapped_column(Text, nullable=False)
