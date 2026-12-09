import time
import uuid
from datetime import UTC, datetime
from decimal import Decimal
from typing import TypeVar

from fastapi import status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.modules.ai_gateway.models import AIUsageLog
from app.modules.ai_gateway.prompt_builder import PromptBuilder
from app.modules.ai_gateway.providers import (
    AIProviderError,
    BaseAIProvider,
    ClaudeProvider,
    GeminiProvider,
    GPT5Provider,
    OllamaProvider,
)
from app.modules.ai_gateway.router import ModelRouter
from app.modules.ai_gateway.schemas import (
    AIFeature,
    AIProviderName,
    GatewayResponse,
    PromptSpec,
    ProviderCallResult,
)
from app.modules.ai_gateway.validator import OutputValidationError, OutputValidator

T = TypeVar("T", bound=BaseModel)

# Approximate USD per 1M tokens for cost observability in ai_usage_logs
_COST_PER_MILLION_USD: dict[AIProviderName, tuple[Decimal, Decimal]] = {
    AIProviderName.OPENAI: (Decimal("2.50"), Decimal("10.00")),
    AIProviderName.ANTHROPIC: (Decimal("3.00"), Decimal("15.00")),
    AIProviderName.GOOGLE: (Decimal("1.25"), Decimal("5.00")),
    AIProviderName.OLLAMA: (Decimal("0.00"), Decimal("0.00")),
}


def _estimate_cost(provider: AIProviderName, prompt_tokens: int, completion_tokens: int) -> Decimal:
    in_rate, out_rate = _COST_PER_MILLION_USD[provider]
    million = Decimal("1000000")
    cost = (Decimal(prompt_tokens) * in_rate + Decimal(completion_tokens) * out_rate) / million
    return cost.quantize(Decimal("0.000001"))


class AIGatewayService:
    """Single entry point for all LLM invocations across CareerOS AI."""

    def __init__(
        self,
        providers: dict[AIProviderName, BaseAIProvider] | None = None,
    ) -> None:
        self._providers: dict[AIProviderName, BaseAIProvider] = providers or {
            AIProviderName.OPENAI: GPT5Provider(),
            AIProviderName.ANTHROPIC: ClaudeProvider(),
            AIProviderName.GOOGLE: GeminiProvider(),
            AIProviderName.OLLAMA: OllamaProvider(),
        }

    async def execute(
        self,
        db: AsyncSession,
        *,
        user_id: uuid.UUID,
        feature: AIFeature,
        prompt_spec: PromptSpec,
        response_schema: type[T],
    ) -> GatewayResponse[T]:
        system_prompt, user_prompt = PromptBuilder.build(prompt_spec)
        route = ModelRouter.resolve(feature)
        billing_month = datetime.now(UTC).strftime("%Y-%m")
        overall_start = time.perf_counter()

        attempts = [
            (route.primary_provider, route.primary_model, False),
            (route.fallback_provider, route.fallback_model, True),
        ]

        last_error_code = "AI_GATEWAY_ERROR"
        last_provider = route.primary_provider
        last_model = route.primary_model

        for provider_name, model_name, is_fallback in attempts:
            provider = self._providers[provider_name]
            last_provider = provider_name
            last_model = model_name
            try:
                call_result = await provider.generate_json(
                    model=model_name,
                    system_prompt=system_prompt,
                    user_prompt=user_prompt,
                    timeout_seconds=route.timeout_seconds,
                )
                validated = OutputValidator.parse_and_validate(
                    call_result.raw_text, response_schema
                )
                return await self._record_success(
                    db=db,
                    user_id=user_id,
                    feature=feature,
                    call_result=call_result,
                    validated=validated,
                    fallback_used=is_fallback,
                    billing_month=billing_month,
                    overall_start=overall_start,
                )
            except AIProviderError as exc:
                last_error_code = exc.code
                continue
            except OutputValidationError:
                last_error_code = "INVALID_AI_JSON_OUTPUT"
                continue

        total_latency_ms = int((time.perf_counter() - overall_start) * 1000)
        db.add(
            AIUsageLog(
                id=uuid.uuid4(),
                user_id=user_id,
                feature=feature.value,
                provider=last_provider.value,
                model=last_model,
                fallback_used=True,
                tokens=0,
                prompt_tokens=0,
                completion_tokens=0,
                cost=Decimal("0"),
                latency_ms=total_latency_ms,
                status="failed",
                billing_month=billing_month,
                error_code=last_error_code,
            )
        )
        await db.flush()
        raise AppException(
            code="AI_SERVICE_UNAVAILABLE",
            message="AI service is temporarily unavailable. Please try again shortly.",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    async def _record_success(
        self,
        *,
        db: AsyncSession,
        user_id: uuid.UUID,
        feature: AIFeature,
        call_result: ProviderCallResult,
        validated: T,
        fallback_used: bool,
        billing_month: str,
        overall_start: float,
    ) -> GatewayResponse[T]:
        total_tokens = call_result.prompt_tokens + call_result.completion_tokens
        cost = _estimate_cost(
            call_result.provider,
            call_result.prompt_tokens,
            call_result.completion_tokens,
        )
        latency_ms = max(call_result.latency_ms, int((time.perf_counter() - overall_start) * 1000))

        db.add(
            AIUsageLog(
                id=uuid.uuid4(),
                user_id=user_id,
                feature=feature.value,
                provider=call_result.provider.value,
                model=call_result.model,
                fallback_used=fallback_used,
                tokens=total_tokens,
                prompt_tokens=call_result.prompt_tokens,
                completion_tokens=call_result.completion_tokens,
                cost=cost,
                latency_ms=latency_ms,
                status="succeeded",
                billing_month=billing_month,
            )
        )
        await db.flush()

        return GatewayResponse(
            data=validated,
            provider=call_result.provider,
            model=call_result.model,
            fallback_used=fallback_used,
            prompt_tokens=call_result.prompt_tokens,
            completion_tokens=call_result.completion_tokens,
            total_tokens=total_tokens,
            cost_usd=cost,
            latency_ms=latency_ms,
        )
