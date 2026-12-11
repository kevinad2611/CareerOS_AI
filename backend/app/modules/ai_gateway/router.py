from app.core.config import get_settings
from app.modules.ai_gateway.schemas import AIFeature, AIProviderName, ModelRoute


class ModelRouter:
    """Resolves primary & fallback model per AI feature according to SAD v1.1."""

    @staticmethod
    def resolve(feature: AIFeature) -> ModelRoute:
        settings = get_settings()
        timeout = settings.ai_request_timeout_seconds

        routing_table: dict[AIFeature, ModelRoute] = {
            AIFeature.RESUME_ATS_ANALYSIS: ModelRoute(
                primary_provider=AIProviderName.OPENAI,
                primary_model=settings.openai_model_primary,
                fallback_provider=AIProviderName.ANTHROPIC,
                fallback_model=settings.anthropic_model_primary,
                timeout_seconds=timeout,
            ),
            AIFeature.RESUME_JD_MATCH: ModelRoute(
                primary_provider=AIProviderName.OPENAI,
                primary_model=settings.openai_model_primary,
                fallback_provider=AIProviderName.ANTHROPIC,
                fallback_model=settings.anthropic_model_primary,
                timeout_seconds=timeout,
            ),
            AIFeature.CAREER_ROADMAP: ModelRoute(
                primary_provider=AIProviderName.OPENAI,
                primary_model=settings.openai_model_primary,
                fallback_provider=AIProviderName.ANTHROPIC,
                fallback_model=settings.anthropic_model_primary,
                timeout_seconds=timeout,
            ),
            AIFeature.DELIVERABLE_DRAFT: ModelRoute(
                primary_provider=AIProviderName.ANTHROPIC,
                primary_model=settings.anthropic_model_primary,
                fallback_provider=AIProviderName.OPENAI,
                fallback_model=settings.openai_model_primary,
                timeout_seconds=timeout,
            ),
            AIFeature.PORTFOLIO_GENERATION: ModelRoute(
                primary_provider=AIProviderName.ANTHROPIC,
                primary_model=settings.anthropic_model_primary,
                fallback_provider=AIProviderName.OPENAI,
                fallback_model=settings.openai_model_primary,
                timeout_seconds=timeout,
            ),
            AIFeature.CV_REWRITE: ModelRoute(
                primary_provider=AIProviderName.ANTHROPIC,
                primary_model=settings.anthropic_model_primary,
                fallback_provider=AIProviderName.OPENAI,
                fallback_model=settings.openai_model_primary,
                timeout_seconds=timeout,
            ),
            AIFeature.SKILL_GAP_ANALYSIS: ModelRoute(
                primary_provider=AIProviderName.GOOGLE,
                primary_model=settings.gemini_model_primary,
                fallback_provider=AIProviderName.ANTHROPIC,
                fallback_model=settings.anthropic_model_primary,
                timeout_seconds=timeout,
            ),
            AIFeature.TEXT_CLASSIFICATION: ModelRoute(
                primary_provider=AIProviderName.OLLAMA,
                primary_model=settings.ollama_model_classifier,
                fallback_provider=AIProviderName.GOOGLE,
                fallback_model=settings.gemini_model_primary,
                timeout_seconds=3.0,
            ),
            AIFeature.INTERVIEW_COACH: ModelRoute(
                primary_provider=AIProviderName.OPENAI,
                primary_model=settings.openai_model_primary,
                fallback_provider=AIProviderName.ANTHROPIC,
                fallback_model=settings.anthropic_model_primary,
                timeout_seconds=timeout,
            ),
            AIFeature.INTERVIEW_EVALUATION: ModelRoute(
                primary_provider=AIProviderName.ANTHROPIC,
                primary_model=settings.anthropic_model_primary,
                fallback_provider=AIProviderName.OPENAI,
                fallback_model=settings.openai_model_primary,
                timeout_seconds=timeout,
            ),
            AIFeature.SALARY_INTELLIGENCE: ModelRoute(
                primary_provider=AIProviderName.GOOGLE,
                primary_model=settings.gemini_model_primary,
                fallback_provider=AIProviderName.ANTHROPIC,
                fallback_model=settings.anthropic_model_primary,
                timeout_seconds=timeout,
            ),
            AIFeature.COVER_LETTER: ModelRoute(
                primary_provider=AIProviderName.ANTHROPIC,
                primary_model=settings.anthropic_model_primary,
                fallback_provider=AIProviderName.OPENAI,
                fallback_model=settings.openai_model_primary,
                timeout_seconds=timeout,
            ),
            AIFeature.LINKEDIN_NORMALIZE: ModelRoute(
                primary_provider=AIProviderName.GOOGLE,
                primary_model=settings.gemini_model_primary,
                fallback_provider=AIProviderName.ANTHROPIC,
                fallback_model=settings.anthropic_model_primary,
                timeout_seconds=timeout,
            ),
            AIFeature.LEARNING_RECOMMENDATION: ModelRoute(
                primary_provider=AIProviderName.GOOGLE,
                primary_model=settings.gemini_model_primary,
                fallback_provider=AIProviderName.ANTHROPIC,
                fallback_model=settings.anthropic_model_primary,
                timeout_seconds=timeout,
            ),
        }
        return routing_table[feature]
