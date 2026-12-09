from abc import ABC, abstractmethod

from app.modules.ai_gateway.schemas import AIProviderName, ProviderCallResult


class AIProviderError(Exception):
    def __init__(self, provider: AIProviderName, code: str, message: str) -> None:
        self.provider = provider
        self.code = code
        self.message = message
        super().__init__(f"[{provider.value}:{code}] {message}")


class BaseAIProvider(ABC):
    provider_name: AIProviderName

    @abstractmethod
    async def generate_json(
        self,
        *,
        model: str,
        system_prompt: str,
        user_prompt: str,
        timeout_seconds: float,
    ) -> ProviderCallResult:
        """Invoke the LLM provider and return raw JSON text with token usage."""
