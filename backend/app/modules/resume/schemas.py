import uuid
from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field

from app.core.i18n import OutputLanguage


class RecommendationPriority(StrEnum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class ScoreBreakdown(BaseModel):
    keywords: int = Field(..., ge=0, le=100)
    formatting: int = Field(..., ge=0, le=100)
    impact: int = Field(..., ge=0, le=100)
    completeness: int = Field(..., ge=0, le=100)


class RecommendationItem(BaseModel):
    priority: RecommendationPriority
    section: str = Field(..., min_length=1, max_length=80)
    suggestion: str = Field(..., min_length=5, max_length=600)


class ATSAnalysisLLMOutput(BaseModel):
    """Strict output schema validated by AI Gateway OutputValidator."""

    ats_score: int = Field(..., ge=0, le=100)
    score_breakdown: ScoreBreakdown
    summary: str = Field(..., min_length=20, max_length=1500)
    extracted_skills: list[str] = Field(..., min_length=1, max_length=60)
    strengths: list[str] = Field(..., min_length=3, max_length=15)
    weaknesses: list[str] = Field(..., min_length=3, max_length=15)
    recommendations: list[RecommendationItem] = Field(..., min_length=3, max_length=15)


class ResumeUploadResponse(BaseModel):
    resume_id: uuid.UUID
    file_name: str
    file_url: str
    file_size_bytes: int
    mime_type: str
    parse_status: str
    extracted_char_count: int
    created_at: datetime


class ResumeAnalyzeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    resume_id: uuid.UUID
    target_role: str | None = Field(default=None, max_length=120)
    language: OutputLanguage = OutputLanguage.VI


class ResumeAnalysisResponse(BaseModel):
    analysis_id: uuid.UUID
    resume_id: uuid.UUID
    target_role: str | None = None
    ats_score: int
    score_breakdown: ScoreBreakdown
    summary: str
    extracted_skills: list[str]
    strengths: list[str]
    weaknesses: list[str]
    recommendations: list[RecommendationItem]
    model_used: str
    latency_ms: int
    created_at: datetime


class ResumeListItem(BaseModel):
    resume_id: uuid.UUID
    file_name: str
    file_url: str
    file_size_bytes: int
    mime_type: str
    parse_status: str
    latest_ats_score: int | None = None
    created_at: datetime


class ResumeDetailResponse(BaseModel):
    resume_id: uuid.UUID
    file_name: str
    file_url: str
    file_size_bytes: int
    mime_type: str
    parse_status: str
    parsed_sections: dict[str, str]
    created_at: datetime
    latest_analysis: ResumeAnalysisResponse | None = None
