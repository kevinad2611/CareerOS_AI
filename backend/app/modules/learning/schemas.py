import uuid
from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field

from app.core.i18n import OutputLanguage


class LearningItemType(StrEnum):
    COURSE = "course"
    CERTIFICATION = "certification"
    PROJECT = "project"


class LearningItemStatus(StrEnum):
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class LearningRecommendationItemLLM(BaseModel):
    item_type: LearningItemType
    title: str = Field(..., min_length=4, max_length=220)
    provider: str = Field(..., min_length=2, max_length=80)
    target_skill: str = Field(..., min_length=2, max_length=120)
    difficulty: str = Field(..., min_length=2, max_length=24)
    estimated_hours: int = Field(..., ge=2, le=400)
    url: str = Field(..., min_length=10, max_length=500)
    rationale: str = Field(..., min_length=10, max_length=500)


class LearningPlanLLMOutput(BaseModel):
    summary: str = Field(..., min_length=20, max_length=1200)
    items: list[LearningRecommendationItemLLM] = Field(..., min_length=4, max_length=10)


class LearningGenerateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    target_role: str = Field(..., min_length=2, max_length=160)
    focus_skills: list[str] = Field(default_factory=list, max_length=10)
    language: OutputLanguage = OutputLanguage.VI


class LearningItemUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: LearningItemStatus | None = None
    record_click: bool = False


class LearningItemResponse(BaseModel):
    item_id: uuid.UUID
    item_type: LearningItemType
    title: str
    provider: str
    target_skill: str
    difficulty: str
    estimated_hours: int
    url: str
    rationale: str
    status: LearningItemStatus
    click_count: int
    completed_at: datetime | None = None


class LearningPlanResponse(BaseModel):
    plan_id: uuid.UUID
    target_role: str
    language: OutputLanguage
    summary: str
    model_used: str
    items: list[LearningItemResponse]
    completed_count: int
    total_count: int
    created_at: datetime
