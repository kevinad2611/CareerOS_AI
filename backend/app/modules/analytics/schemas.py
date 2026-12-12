import uuid
from datetime import date, datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field


class GoalCategory(StrEnum):
    INCOME = "income"
    PROMOTION = "promotion"
    CERTIFICATION = "certification"
    INTERVIEW = "interview"
    SKILL = "skill"


class GoalStatus(StrEnum):
    ACTIVE = "active"
    COMPLETED = "completed"
    PAUSED = "paused"


class HealthScoreBreakdown(BaseModel):
    resume: int = Field(..., ge=0, le=100)
    skills: int = Field(..., ge=0, le=100)
    certifications: int = Field(..., ge=0, le=100)
    interview_readiness: int = Field(..., ge=0, le=100)
    career_progress: int = Field(..., ge=0, le=100)


class SuccessScoreBreakdown(BaseModel):
    income_growth: int = Field(..., ge=0, le=100)
    promotion_readiness: int = Field(..., ge=0, le=100)
    learning_achievement: int = Field(..., ge=0, le=100)
    interview_success: int = Field(..., ge=0, le=100)


class CareerAlertItem(BaseModel):
    code: str
    severity: str  # info | warning | high
    title_vi: str
    title_en: str
    description_vi: str
    description_en: str
    action_href: str


class MonthlyGrowthSessionPoint(BaseModel):
    month: str
    sessions: int


class CareerGoalCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(..., min_length=3, max_length=200)
    category: GoalCategory = GoalCategory.PROMOTION
    target_metric: str | None = Field(default=None, max_length=120)
    target_date: date | None = None
    progress_pct: int = Field(default=0, ge=0, le=100)


class CareerGoalUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str | None = Field(default=None, min_length=3, max_length=200)
    target_metric: str | None = Field(default=None, max_length=120)
    target_date: date | None = None
    progress_pct: int | None = Field(default=None, ge=0, le=100)
    status: GoalStatus | None = None


class CareerGoalResponse(BaseModel):
    goal_id: uuid.UUID
    title: str
    category: GoalCategory
    target_metric: str | None = None
    target_date: date | None = None
    progress_pct: int
    status: GoalStatus
    created_at: datetime
    updated_at: datetime


class TrackEventRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    event_name: str = Field(..., min_length=2, max_length=64)
    session_id: str | None = Field(default=None, max_length=64)
    context: str = Field(default="platform", max_length=64)
    metadata: dict[str, object] = Field(default_factory=dict)


class AnalyticsOverviewResponse(BaseModel):
    health_score: int
    success_score: int | None = None
    health_breakdown: HealthScoreBreakdown
    success_breakdown: SuccessScoreBreakdown | None = None
    monthly_growth_sessions: int
    monthly_series: list[MonthlyGrowthSessionPoint]
    alerts: list[CareerAlertItem] = Field(default_factory=list)
    goals: list[CareerGoalResponse] = Field(default_factory=list)
    analytics_full_locked: bool = False
    calculated_at: datetime
