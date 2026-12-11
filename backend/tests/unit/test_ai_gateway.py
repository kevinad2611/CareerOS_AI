import uuid
from unittest.mock import AsyncMock, MagicMock

import pytest
from pydantic import BaseModel, Field

from app.core.exceptions import AppException
from app.modules.ai_gateway.embeddings import BGEM3EmbeddingService
from app.modules.ai_gateway.models import AIUsageLog
from app.modules.ai_gateway.prompt_builder import PromptBuilder
from app.modules.ai_gateway.providers.base import AIProviderError, BaseAIProvider
from app.modules.ai_gateway.router import ModelRouter
from app.modules.ai_gateway.schemas import (
    AIFeature,
    AIProviderName,
    PromptSpec,
    ProviderCallResult,
)
from app.modules.ai_gateway.seed_benchmarks import ROLE_BENCHMARKS
from app.modules.ai_gateway.service import AIGatewayService


class SampleATSOutput(BaseModel):
    ats_score: int = Field(..., ge=0, le=100)
    summary: str


class StubProvider(BaseAIProvider):
    def __init__(
        self,
        provider_name: AIProviderName,
        *,
        raw_text: str | None = None,
        error: AIProviderError | None = None,
    ) -> None:
        self.provider_name = provider_name
        self._raw_text = raw_text
        self._error = error
        self.calls = 0

    async def generate_json(
        self,
        *,
        model: str,
        system_prompt: str,
        user_prompt: str,
        timeout_seconds: float,
    ) -> ProviderCallResult:
        self.calls += 1
        if self._error is not None:
            raise self._error
        return ProviderCallResult(
            provider=self.provider_name,
            model=model,
            raw_text=self._raw_text or "{}",
            prompt_tokens=200,
            completion_tokens=100,
            latency_ms=420,
        )


def _sample_spec() -> PromptSpec:
    return PromptSpec(
        role="Principal Technical Recruiter",
        context={"resume_text": "Linux Admin 4 years"},
        task="Evaluate resume ATS compatibility.",
        constraints=["Keep summary under 3 sentences."],
        output_schema=SampleATSOutput.model_json_schema(),
        validation=["ats_score must be between 0 and 100"],
    )


def test_prompt_builder_enforces_all_6_parts() -> None:
    system_prompt, user_prompt = PromptBuilder.build(_sample_spec())
    combined = f"{system_prompt}\n{user_prompt}"
    for section in (
        "### ROLE",
        "### CONTEXT",
        "### TASK",
        "### CONSTRAINTS",
        "### OUTPUT_SCHEMA",
        "### VALIDATION",
    ):
        assert section in combined


def test_model_router_matches_sad_mapping() -> None:
    ats_route = ModelRouter.resolve(AIFeature.RESUME_ATS_ANALYSIS)
    assert ats_route.primary_provider == AIProviderName.OPENAI
    assert ats_route.fallback_provider == AIProviderName.ANTHROPIC
    assert ModelRouter.resolve(AIFeature.CAREER_ROADMAP).primary_provider == AIProviderName.OPENAI
    assert (
        ModelRouter.resolve(AIFeature.PORTFOLIO_GENERATION).primary_provider
        == AIProviderName.ANTHROPIC
    )
    assert (
        ModelRouter.resolve(AIFeature.SKILL_GAP_ANALYSIS).primary_provider == AIProviderName.GOOGLE
    )
    assert (
        ModelRouter.resolve(AIFeature.TEXT_CLASSIFICATION).primary_provider == AIProviderName.OLLAMA
    )


async def test_gateway_gpt5_failure_falls_back_to_claude_and_logs_usage() -> None:
    gpt5 = StubProvider(
        AIProviderName.OPENAI,
        error=AIProviderError(AIProviderName.OPENAI, "PROVIDER_TIMEOUT", "GPT-5 timeout"),
    )
    claude = StubProvider(
        AIProviderName.ANTHROPIC,
        raw_text='```json\n{"ats_score": 84, "summary": "Strong Linux profile."}\n```',
    )
    gateway = AIGatewayService(
        providers={
            AIProviderName.OPENAI: gpt5,
            AIProviderName.ANTHROPIC: claude,
            AIProviderName.GOOGLE: StubProvider(AIProviderName.GOOGLE),
            AIProviderName.OLLAMA: StubProvider(AIProviderName.OLLAMA),
        }
    )

    db = MagicMock()
    db.add = MagicMock()
    db.flush = AsyncMock()

    result = await gateway.execute(
        db,
        user_id=uuid.uuid4(),
        feature=AIFeature.RESUME_ATS_ANALYSIS,
        prompt_spec=_sample_spec(),
        response_schema=SampleATSOutput,
    )

    assert gpt5.calls == 1
    assert claude.calls == 1
    assert result.fallback_used is True
    assert result.provider == AIProviderName.ANTHROPIC
    assert result.data.ats_score == 84
    assert result.total_tokens == 300

    logged = db.add.call_args[0][0]
    assert isinstance(logged, AIUsageLog)
    assert logged.fallback_used is True
    assert logged.status == "succeeded"


async def test_gateway_invalid_json_triggers_fallback_or_503() -> None:
    gpt5 = StubProvider(AIProviderName.OPENAI, raw_text="not valid json")
    claude = StubProvider(AIProviderName.ANTHROPIC, raw_text='{"ats_score": 999}')  # fails ge/le
    gateway = AIGatewayService(
        providers={
            AIProviderName.OPENAI: gpt5,
            AIProviderName.ANTHROPIC: claude,
            AIProviderName.GOOGLE: StubProvider(AIProviderName.GOOGLE),
            AIProviderName.OLLAMA: StubProvider(AIProviderName.OLLAMA),
        }
    )

    db = MagicMock()
    db.add = MagicMock()
    db.flush = AsyncMock()

    with pytest.raises(AppException) as exc_info:
        await gateway.execute(
            db,
            user_id=uuid.uuid4(),
            feature=AIFeature.RESUME_ATS_ANALYSIS,
            prompt_spec=_sample_spec(),
            response_schema=SampleATSOutput,
        )

    assert exc_info.value.status_code == 503
    logged = db.add.call_args[0][0]
    assert isinstance(logged, AIUsageLog)
    assert logged.status == "failed"


def test_bge_m3_deterministic_vector_and_all_5_user_class_benchmarks() -> None:
    vec = BGEM3EmbeddingService.deterministic_embed("Cloud Security AWS Linux", dim=1024)
    assert len(vec) == 1024
    assert abs(sum(v * v for v in vec) - 1.0) < 1e-5

    classes = {item["user_class"] for item in ROLE_BENCHMARKS}
    assert classes == {"it_support", "ot_engineer", "data_analyst", "engineer", "it_manager"}


async def test_gateway_unconfigured_primary_and_fallback_returns_clear_error(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from app.core.config import get_settings

    settings = get_settings()
    monkeypatch.setattr(settings, "openai_api_key", "")
    monkeypatch.setattr(settings, "anthropic_api_key", "")
    monkeypatch.setattr(settings, "gemini_api_key", "")

    gpt5 = StubProvider(
        AIProviderName.OPENAI,
        error=AIProviderError(AIProviderName.OPENAI, "PROVIDER_NOT_CONFIGURED", "no key"),
    )
    claude = StubProvider(
        AIProviderName.ANTHROPIC,
        error=AIProviderError(AIProviderName.ANTHROPIC, "PROVIDER_NOT_CONFIGURED", "no key"),
    )
    gateway = AIGatewayService(
        providers={
            AIProviderName.OPENAI: gpt5,
            AIProviderName.ANTHROPIC: claude,
            AIProviderName.GOOGLE: StubProvider(AIProviderName.GOOGLE),
            AIProviderName.OLLAMA: StubProvider(AIProviderName.OLLAMA),
        }
    )

    db = MagicMock()
    db.add = MagicMock()
    db.flush = AsyncMock()

    with pytest.raises(AppException) as exc_info:
        await gateway.execute(
            db,
            user_id=uuid.uuid4(),
            feature=AIFeature.RESUME_ATS_ANALYSIS,
            prompt_spec=_sample_spec(),
            response_schema=SampleATSOutput,
        )

    assert exc_info.value.status_code == 503
    assert exc_info.value.code == "AI_PROVIDER_NOT_CONFIGURED"


async def test_gateway_single_gemini_key_serves_as_tertiary_fallback(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from app.core.config import get_settings

    settings = get_settings()
    monkeypatch.setattr(settings, "openai_api_key", "")
    monkeypatch.setattr(settings, "anthropic_api_key", "")
    monkeypatch.setattr(settings, "gemini_api_key", "test-gemini-key")

    gpt5 = StubProvider(
        AIProviderName.OPENAI,
        error=AIProviderError(AIProviderName.OPENAI, "PROVIDER_NOT_CONFIGURED", "no key"),
    )
    claude = StubProvider(
        AIProviderName.ANTHROPIC,
        error=AIProviderError(AIProviderName.ANTHROPIC, "PROVIDER_NOT_CONFIGURED", "no key"),
    )
    gemini = StubProvider(
        AIProviderName.GOOGLE,
        raw_text='{"ats_score": 81, "summary": "Fallback via Gemini."}',
    )
    gateway = AIGatewayService(
        providers={
            AIProviderName.OPENAI: gpt5,
            AIProviderName.ANTHROPIC: claude,
            AIProviderName.GOOGLE: gemini,
            AIProviderName.OLLAMA: StubProvider(AIProviderName.OLLAMA),
        }
    )

    db = MagicMock()
    db.add = MagicMock()
    db.flush = AsyncMock()

    result = await gateway.execute(
        db,
        user_id=uuid.uuid4(),
        feature=AIFeature.RESUME_ATS_ANALYSIS,
        prompt_spec=_sample_spec(),
        response_schema=SampleATSOutput,
    )

    assert gemini.calls == 1
    assert result.fallback_used is True
    assert result.provider == AIProviderName.GOOGLE
    assert result.data.ats_score == 81


async def test_gemini_provider_retries_fallback_model_on_transient_503(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from app.core.config import get_settings
    from app.modules.ai_gateway.providers.gemini import GeminiProvider

    settings = get_settings()
    monkeypatch.setattr(settings, "gemini_api_key", "test-gemini-key")

    provider = GeminiProvider()
    called_models: list[str] = []

    async def fake_call_model(
        *,
        api_key: str,
        model: str,
        system_prompt: str,
        user_prompt: str,
        timeout_seconds: float,
    ) -> ProviderCallResult:
        called_models.append(model)
        if len(called_models) == 1:
            raise AIProviderError(AIProviderName.GOOGLE, "HTTP_503", "Service overloaded")
        return ProviderCallResult(
            provider=AIProviderName.GOOGLE,
            model=model,
            raw_text='{"ats_score": 88, "summary": "Recovered via secondary Gemini model."}',
            prompt_tokens=100,
            completion_tokens=50,
            latency_ms=820,
        )

    monkeypatch.setattr(provider, "_call_model", fake_call_model)
    result = await provider.generate_json(
        model="gemini-3.5-flash-lite",
        system_prompt="sys",
        user_prompt="usr",
        timeout_seconds=10.0,
    )
    assert len(called_models) == 2
    assert called_models[0] == "gemini-3.5-flash-lite"
    assert called_models[1] == "gemini-flash-lite-latest"
    assert result.model == "gemini-flash-lite-latest"
