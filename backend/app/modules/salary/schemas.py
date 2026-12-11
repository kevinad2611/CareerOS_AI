import uuid
from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field

from app.core.i18n import OutputLanguage


class SeniorityLevel(StrEnum):
    JUNIOR = "junior"
    MID = "mid"
    SENIOR = "senior"
    LEAD = "lead"
    MANAGER = "manager"
    DIRECTOR = "director"


class SkillROISchema(BaseModel):
    skill_name: str = Field(..., min_length=2, max_length=120)
    estimated_uplift_pct: int = Field(..., ge=1, le=80)
    estimated_uplift_monthly: int = Field(..., ge=500_000, le=200_000_000)
    learning_months: int = Field(..., ge=1, le=24)
    demand_score: int = Field(..., ge=1, le=100)
    rationale: str = Field(..., min_length=10, max_length=500)


class PromotionForecastSchema(BaseModel):
    next_role: str = Field(..., min_length=2, max_length=160)
    estimated_months: int = Field(..., ge=3, le=48)
    readiness_probability: int = Field(..., ge=1, le=100)
    expected_salary_jump_pct: int = Field(..., ge=5, le=100)
    key_accelerators: list[str] = Field(..., min_length=2, max_length=5)


class CompensationTrendPoint(BaseModel):
    year: int = Field(..., ge=2022, le=2030)
    median_monthly: int = Field(..., ge=3_000_000, le=500_000_000)
    yoy_growth_pct: float = Field(..., ge=-20.0, le=50.0)


class SalaryIntelligenceLLMOutput(BaseModel):
    min_monthly: int = Field(..., ge=3_000_000, le=400_000_000)
    median_monthly: int = Field(..., ge=4_000_000, le=450_000_000)
    p75_monthly: int = Field(..., ge=5_000_000, le=500_000_000)
    max_monthly: int = Field(..., ge=6_000_000, le=600_000_000)
    market_summary: str = Field(..., min_length=30, max_length=1500)
    skill_roi: list[SkillROISchema] = Field(..., min_length=3, max_length=6)
    promotion_forecast: PromotionForecastSchema
    compensation_trends: list[CompensationTrendPoint] = Field(..., min_length=4, max_length=6)
    negotiation_tips: list[str] = Field(..., min_length=3, max_length=6)


class SalaryAnalyzeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    role_title: str = Field(..., min_length=2, max_length=160)
    seniority_level: SeniorityLevel = SeniorityLevel.MID
    location: str = Field(default="Ho Chi Minh City, Vietnam", min_length=2, max_length=120)
    current_salary_monthly: int | None = Field(default=None, ge=1_000_000, le=500_000_000)
    language: OutputLanguage = OutputLanguage.VI


class SalaryReportResponse(BaseModel):
    report_id: uuid.UUID
    role_title: str
    seniority_level: SeniorityLevel
    location: str
    language: OutputLanguage
    currency: str = "VND"
    min_monthly: int
    median_monthly: int
    p75_monthly: int
    max_monthly: int
    market_summary: str
    skill_roi: list[SkillROISchema]
    promotion_forecast: PromotionForecastSchema | None = None
    compensation_trends: list[CompensationTrendPoint]
    negotiation_tips: list[str] = Field(default_factory=list)
    executive_locked: bool = False
    model_used: str
    created_at: datetime
