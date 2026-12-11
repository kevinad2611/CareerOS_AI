import uuid
from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field

from app.core.i18n import OutputLanguage


class InterviewType(StrEnum):
    HR = "hr"
    TECHNICAL = "technical"
    LEADERSHIP = "leadership"
    VOICE = "voice"


class InterviewDifficulty(StrEnum):
    JUNIOR = "junior"
    MID = "mid"
    SENIOR = "senior"
    MANAGER = "manager"


class AnswerInputMode(StrEnum):
    TEXT = "text"
    VOICE = "voice"


class GeneratedQuestionItem(BaseModel):
    category: str = Field(..., min_length=2, max_length=64)
    question_text: str = Field(..., min_length=10, max_length=1000)
    expected_competency: str = Field(..., min_length=3, max_length=160)
    sample_outline: str = Field(..., min_length=10, max_length=600)


class GeneratedQuestionsLLMOutput(BaseModel):
    questions: list[GeneratedQuestionItem] = Field(..., min_length=3, max_length=8)


class RubricBreakdown(BaseModel):
    clarity: int = Field(..., ge=0, le=100)
    technical_depth: int = Field(..., ge=0, le=100)
    star_structure: int = Field(..., ge=0, le=100)
    relevance: int = Field(..., ge=0, le=100)


class AnswerEvaluationLLMOutput(BaseModel):
    score: int = Field(..., ge=0, le=100)
    rubric_scores: RubricBreakdown
    strengths: list[str] = Field(..., min_length=1, max_length=5)
    improvements: list[str] = Field(..., min_length=1, max_length=5)
    ideal_answer: str = Field(..., min_length=20, max_length=2000)


class ImprovementPlanLLMOutput(BaseModel):
    summary: str = Field(..., min_length=20, max_length=1200)
    top_strengths: list[str] = Field(..., min_length=2, max_length=5)
    priority_gaps: list[str] = Field(..., min_length=2, max_length=5)
    next_steps: list[str] = Field(..., min_length=3, max_length=6)
    readiness_verdict: str = Field(..., min_length=4, max_length=120)


class CreateInterviewSessionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    target_role: str = Field(..., min_length=2, max_length=160)
    interview_type: InterviewType = InterviewType.TECHNICAL
    difficulty: InterviewDifficulty = InterviewDifficulty.MID
    question_count: int = Field(default=5, ge=3, le=8)
    language: OutputLanguage = OutputLanguage.VI


class SubmitAnswerRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    question_id: uuid.UUID
    answer_text: str = Field(..., min_length=10, max_length=6000)
    input_mode: AnswerInputMode = AnswerInputMode.TEXT


class InterviewAnswerResponse(BaseModel):
    answer_id: uuid.UUID
    question_id: uuid.UUID
    answer_text: str
    input_mode: AnswerInputMode
    score: int
    rubric_scores: RubricBreakdown
    strengths: list[str]
    improvements: list[str]
    ideal_answer: str
    model_used: str
    created_at: datetime


class InterviewQuestionResponse(BaseModel):
    question_id: uuid.UUID
    order_index: int
    category: str
    question_text: str
    expected_competency: str
    sample_outline: str | None = None
    answer: InterviewAnswerResponse | None = None


class InterviewSessionSummary(BaseModel):
    session_id: uuid.UUID
    target_role: str
    interview_type: InterviewType
    difficulty: InterviewDifficulty
    language: OutputLanguage
    status: str
    overall_score: int | None = None
    question_count: int = 0
    answered_count: int = 0
    created_at: datetime
    completed_at: datetime | None = None


class InterviewSessionDetail(BaseModel):
    session_id: uuid.UUID
    target_role: str
    interview_type: InterviewType
    difficulty: InterviewDifficulty
    language: OutputLanguage
    status: str
    overall_score: int | None = None
    improvement_plan: ImprovementPlanLLMOutput | None = None
    model_used: str
    questions: list[InterviewQuestionResponse]
    created_at: datetime
    completed_at: datetime | None = None
