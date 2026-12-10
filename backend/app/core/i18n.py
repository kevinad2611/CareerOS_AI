from enum import StrEnum


class OutputLanguage(StrEnum):
    """Supported output languages for CareerOS AI content and PDF documents."""

    VI = "vi"
    EN = "en"


def build_language_constraint(language: OutputLanguage, *, domain: str) -> str:
    """Return a strict, unambiguous LLM language instruction for PromptSpec.constraints."""
    if language == OutputLanguage.EN:
        return (
            f"Write ALL human-readable {domain} text strictly in clear, professional American "
            "English. Do not mix Vietnamese phrases."
        )
    return (
        f"Write ALL human-readable {domain} text strictly in natural, professional Vietnamese "
        "(keep standard technical terms, tool names, and certification acronyms such as AWS, "
        "Kubernetes, SQL, ITIL, or CISSP in English)."
    )
