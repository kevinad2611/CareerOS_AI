import json

from app.modules.ai_gateway.schemas import PromptSpec

_UNIVERSAL_CONSTRAINTS = [
    "Return ONLY valid JSON matching OUTPUT_SCHEMA with no markdown fences or extra commentary.",
    "No hallucination: ground every claim strictly in CONTEXT or established industry standards.",
    "Optimize token usage while preserving complete, actionable technical detail.",
]


class PromptBuilder:
    """Builds 6-part prompts (ROLE, CONTEXT, TASK, CONSTRAINTS, OUTPUT_SCHEMA, VALIDATION)."""

    @staticmethod
    def build(spec: PromptSpec) -> tuple[str, str]:
        all_constraints = [*_UNIVERSAL_CONSTRAINTS, *spec.constraints]
        constraints_block = "\n".join(f"- {item}" for item in all_constraints)
        validation_block = "\n".join(f"- {item}" for item in spec.validation)

        system_prompt = (
            f"### ROLE\n{spec.role.strip()}\n\n"
            f"### CONSTRAINTS\n{constraints_block}\n\n"
            f"### VALIDATION\n{validation_block}"
        )

        context_json = json.dumps(spec.context, ensure_ascii=False, separators=(",", ":"))
        schema_json = json.dumps(spec.output_schema, ensure_ascii=False, separators=(",", ":"))

        user_prompt = (
            f"### CONTEXT\n{context_json}\n\n"
            f"### TASK\n{spec.task.strip()}\n\n"
            f"### OUTPUT_SCHEMA\n{schema_json}"
        )
        return system_prompt, user_prompt
