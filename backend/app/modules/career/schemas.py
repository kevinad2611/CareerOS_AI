import uuid
from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.core.i18n import OutputLanguage
from app.modules.profile.taxonomy import validate_taxonomy_codes


class GapPriority(StrEnum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class RoadmapQuarter(StrEnum):
    Q1 = "Q1"
    Q2 = "Q2"
    Q3 = "Q3"
    Q4 = "Q4"


class RoadmapMilestone(BaseModel):
    month: int = Field(..., ge=1, le=12)
    quarter: RoadmapQuarter
    title: str = Field(..., min_length=3, max_length=160)
    action: str = Field(..., min_length=10, max_length=600)
    deliverable: str = Field(..., min_length=3, max_length=300)
    completed: bool = False


class CertificationSuggestion(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    issuer: str = Field(..., min_length=2, max_length=120)
    target_quarter: RoadmapQuarter | None = None
    priority: GapPriority = GapPriority.HIGH
    reason: str = Field(..., min_length=5, max_length=500)


class CareerRoadmapLLMOutput(BaseModel):
    """Strict output schema enforcing FR-016 (>= 12 concrete actions across 12 months)."""

    roadmap: list[RoadmapMilestone] = Field(..., min_length=12, max_length=24)
    certification_suggestions: list[CertificationSuggestion] = Field(
        ...,
        min_length=2,
        max_length=8,
    )


class MissingSkillItem(BaseModel):
    skill: str = Field(..., min_length=1, max_length=120)
    current_level: str = Field(..., min_length=1, max_length=40)
    required_level: str = Field(..., min_length=1, max_length=40)
    priority: GapPriority
    recommended_action: str = Field(..., min_length=5, max_length=500)


class SkillGapLLMOutput(BaseModel):
    """Strict output schema for FR-017 Skill Gap Analysis."""

    readiness_score: int = Field(..., ge=0, le=100)
    matched_skills: list[str] = Field(default_factory=list, max_length=50)
    missing_skills: list[MissingSkillItem] = Field(..., min_length=1, max_length=30)
    certification_suggestions: list[CertificationSuggestion] = Field(
        ...,
        min_length=2,
        max_length=8,
    )


class CareerRoadmapRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    current_role: str = Field(..., min_length=2, max_length=120)
    target_role: str = Field(..., min_length=2, max_length=120)
    resume_id: uuid.UUID | None = None
    language: OutputLanguage = OutputLanguage.VI
    industry_group_code: str | None = Field(default=None, max_length=64)
    industry_sector_code: str | None = Field(default=None, max_length=64)
    specialization_code: str | None = Field(default=None, max_length=64)

    @model_validator(mode="after")
    def check_taxonomy(self) -> "CareerRoadmapRequest":
        g, s, sp = validate_taxonomy_codes(
            self.industry_group_code,
            self.industry_sector_code,
            self.specialization_code,
        )
        self.industry_group_code = g
        self.industry_sector_code = s
        self.specialization_code = sp
        return self


class CareerRoadmapResponse(BaseModel):
    roadmap_id: uuid.UUID
    current_role: str
    target_role: str
    duration_months: int
    roadmap: list[RoadmapMilestone]
    certification_suggestions: list[CertificationSuggestion]
    model_used: str
    created_at: datetime


class MilestoneToggleRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    index: int = Field(..., ge=0, le=23)
    completed: bool


class SkillGapRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    current_role: str = Field(..., min_length=2, max_length=120)
    target_role: str = Field(..., min_length=2, max_length=120)
    current_skills: list[str] = Field(default_factory=list, max_length=60)
    roadmap_id: uuid.UUID | None = None
    language: OutputLanguage = OutputLanguage.VI
    industry_group_code: str | None = Field(default=None, max_length=64)
    industry_sector_code: str | None = Field(default=None, max_length=64)
    specialization_code: str | None = Field(default=None, max_length=64)

    @model_validator(mode="after")
    def check_taxonomy(self) -> "SkillGapRequest":
        g, s, sp = validate_taxonomy_codes(
            self.industry_group_code,
            self.industry_sector_code,
            self.specialization_code,
        )
        self.industry_group_code = g
        self.industry_sector_code = s
        self.specialization_code = sp
        return self


class SkillGapResponse(BaseModel):
    skill_gap_id: uuid.UUID
    current_role: str
    target_role: str
    readiness_score: int
    matched_skills: list[str]
    missing_skills: list[MissingSkillItem]
    certification_suggestions: list[CertificationSuggestion]
    model_used: str
    created_at: datetime


class CareerStateResponse(BaseModel):
    latest_roadmap: CareerRoadmapResponse | None = None
    latest_skill_gap: SkillGapResponse | None = None


class DeliverableDraftRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    index: int = Field(..., ge=0, le=23)
    language: OutputLanguage = OutputLanguage.VI


class DeliverableDraftSection(BaseModel):
    heading: str = Field(..., min_length=2, max_length=160)
    content: str = Field(..., min_length=10, max_length=2500)


class DeliverableDraftLLMOutput(BaseModel):
    """Structured practical deliverable draft generated via AI Gateway."""

    document_title: str = Field(..., min_length=4, max_length=180)
    executive_summary: str = Field(..., min_length=20, max_length=1200)
    sections: list[DeliverableDraftSection] = Field(..., min_length=3, max_length=8)
    action_checklist: list[str] = Field(..., min_length=3, max_length=12)


class DeliverableDraftResponse(BaseModel):
    roadmap_id: uuid.UUID
    milestone_index: int
    month: int
    quarter: RoadmapQuarter
    milestone_title: str
    deliverable_name: str
    document_title: str
    executive_summary: str
    sections: list[DeliverableDraftSection]
    action_checklist: list[str]
    markdown_content: str
    language: OutputLanguage
    model_used: str
    latency_ms: int
