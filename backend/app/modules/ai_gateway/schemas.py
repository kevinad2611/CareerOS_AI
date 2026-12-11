from dataclasses import dataclass, field
from decimal import Decimal
from enum import StrEnum
from typing import Any

from pydantic import BaseModel


class AIFeature(StrEnum):
    RESUME_ATS_ANALYSIS = "resume_ats_analysis"
    RESUME_JD_MATCH = "resume_jd_match"
    CAREER_ROADMAP = "career_roadmap"
    DELIVERABLE_DRAFT = "deliverable_draft"
    PORTFOLIO_GENERATION = "portfolio_generation"
    CV_REWRITE = "cv_rewrite"
    SKILL_GAP_ANALYSIS = "skill_gap_analysis"
    TEXT_CLASSIFICATION = "text_classification"
    INTERVIEW_COACH = "interview_coach"
    INTERVIEW_EVALUATION = "interview_evaluation"
    SALARY_INTELLIGENCE = "salary_intelligence"
    COVER_LETTER = "cover_letter"
    LINKEDIN_NORMALIZE = "linkedin_normalize"
    LEARNING_RECOMMENDATION = "learning_recommendation"


class AIProviderName(StrEnum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    GOOGLE = "google"
    OLLAMA = "ollama"


@dataclass(frozen=True)
class PromptSpec:
    """Mandatory 6-part prompt specification enforced by CareerOS AI Gateway."""

    role: str
    context: dict[str, Any]
    task: str
    constraints: list[str]
    output_schema: dict[str, Any]
    validation: list[str]


@dataclass(frozen=True)
class ModelRoute:
    primary_provider: AIProviderName
    primary_model: str
    fallback_provider: AIProviderName
    fallback_model: str
    timeout_seconds: float


@dataclass(frozen=True)
class ProviderCallResult:
    provider: AIProviderName
    model: str
    raw_text: str
    prompt_tokens: int = 0
    completion_tokens: int = 0
    latency_ms: int = 0


@dataclass(frozen=True)
class GatewayResponse[T: BaseModel]:
    data: T
    provider: AIProviderName
    model: str
    fallback_used: bool
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    cost_usd: Decimal
    latency_ms: int
    metadata: dict[str, Any] = field(default_factory=dict)
