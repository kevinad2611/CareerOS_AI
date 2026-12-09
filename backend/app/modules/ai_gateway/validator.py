import json
import re
from typing import TypeVar

from pydantic import BaseModel, ValidationError

T = TypeVar("T", bound=BaseModel)

_FENCE_REGEX = re.compile(r"^```(?:json)?\s*(.*?)\s*```$", re.DOTALL | re.IGNORECASE)


class OutputValidationError(Exception):
    def __init__(self, message: str) -> None:
        self.message = message
        super().__init__(message)


class OutputValidator:
    """Enforces JSON Output Only and strict Pydantic v2 schema validation."""

    @staticmethod
    def parse_and_validate(raw_text: str, schema_cls: type[T]) -> T:
        cleaned = raw_text.strip()
        fence_match = _FENCE_REGEX.match(cleaned)
        if fence_match:
            cleaned = fence_match.group(1).strip()

        try:
            payload = json.loads(cleaned)
        except json.JSONDecodeError as exc:
            raise OutputValidationError(f"Invalid JSON output: {exc.msg}") from exc

        try:
            return schema_cls.model_validate(payload)
        except ValidationError as exc:
            raise OutputValidationError(f"Schema validation failed: {exc.errors()}") from exc
