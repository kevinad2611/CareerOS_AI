import io
import json
import uuid
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, MagicMock

import jwt
import pytest
from docx import Document
from httpx import AsyncClient
from pypdf import PdfWriter

from app.core.config import get_settings
from app.core.database import get_db
from app.main import app
from app.modules.ai_gateway.providers.base import BaseAIProvider
from app.modules.ai_gateway.schemas import AIProviderName, ProviderCallResult
from app.modules.ai_gateway.service import AIGatewayService
from app.modules.auth.models import User
from app.modules.resume.models import Resume
from app.modules.resume.parser import MAX_RESUME_SIZE_BYTES
from app.modules.resume.router import ai_resume_rate_limit, get_resume_service
from app.modules.resume.service import ResumeService
from app.modules.subscription.quota import require_ai_quota


def _make_jwt(subject: str) -> str:
    settings = get_settings()
    return jwt.encode(
        {
            "sub": subject,
            "email": "resume@careeros.ai",
            "exp": datetime.now(UTC) + timedelta(hours=1),
        },
        settings.supabase_jwt_secret,
        algorithm=settings.jwt_algorithm,
    )


def _create_docx_bytes(text: str) -> bytes:
    buf = io.BytesIO()
    doc = Document()
    doc.add_paragraph(text)
    doc.save(buf)
    return buf.getvalue()


def _create_blank_pdf_bytes() -> bytes:
    buf = io.BytesIO()
    writer = PdfWriter()
    writer.add_blank_page(width=595, height=842)
    writer.write(buf)
    return buf.getvalue()


class FakeProvider(BaseAIProvider):
    def __init__(self, provider_name: AIProviderName, payload: dict[str, object]) -> None:
        self.provider_name = provider_name
        self._payload = payload

    async def generate_json(
        self,
        *,
        model: str,
        system_prompt: str,
        user_prompt: str,
        timeout_seconds: float,
    ) -> ProviderCallResult:
        return ProviderCallResult(
            provider=self.provider_name,
            model=model,
            raw_text=json.dumps(self._payload),
            prompt_tokens=500,
            completion_tokens=300,
            latency_ms=1200,
        )


@pytest.fixture(autouse=True)
def reset_overrides():
    async def noop_rl() -> None:
        return None

    app.dependency_overrides[ai_resume_rate_limit] = noop_rl
    app.dependency_overrides[require_ai_quota] = noop_rl
    yield
    app.dependency_overrides.clear()


async def test_fr011_and_fr012_upload_valid_docx_parses_and_stores_in_r2(
    client: AsyncClient,
) -> None:
    user_id = uuid.uuid4()
    supabase_uid = uuid.uuid4()
    user = User(
        id=user_id,
        supabase_uid=supabase_uid,
        email="resume@careeros.ai",
        full_name="Nguyen Van A",
        user_class="engineer",
        is_active=True,
    )

    mock_db = MagicMock()
    mock_db.scalar = AsyncMock(return_value=user)
    mock_db.add = MagicMock()
    mock_db.flush = AsyncMock()
    mock_db.commit = AsyncMock()

    mock_storage = MagicMock()
    mock_storage.upload_bytes.return_value = "https://cdn.careeros.ai/resumes/test.docx"

    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_resume_service] = lambda: ResumeService(
        storage_client=mock_storage
    )

    docx_bytes = _create_docx_bytes(
        "Nguyen Van A - Experience: 4 years Linux, Docker, AWS IAM, Python. Skills: Linux, SQL."
    )
    token = _make_jwt(str(supabase_uid))
    resp = await client.post(
        "/api/v1/resume/upload",
        headers={"Authorization": f"Bearer {token}"},
        files={"file": ("cv_nguyen_a.docx", docx_bytes, "application/octet-stream")},
    )

    assert resp.status_code == 201
    data = resp.json()["data"]
    assert data["parse_status"] == "parsed"
    assert data["extracted_char_count"] > 40
    assert data["file_url"] == "https://cdn.careeros.ai/resumes/test.docx"
    mock_storage.upload_bytes.assert_called_once()


async def test_fr011_upload_rejects_spoofed_file_422_and_oversize_413(
    client: AsyncClient,
) -> None:
    supabase_uid = uuid.uuid4()
    user = User(
        id=uuid.uuid4(),
        supabase_uid=supabase_uid,
        email="resume@careeros.ai",
        full_name="Test",
        user_class="it_support",
        is_active=True,
    )
    mock_db = MagicMock()
    mock_db.scalar = AsyncMock(return_value=user)
    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_resume_service] = lambda: ResumeService(
        storage_client=MagicMock()
    )

    token = _make_jwt(str(supabase_uid))

    # Spoofed PDF (plain text renamed .pdf)
    bad_resp = await client.post(
        "/api/v1/resume/upload",
        headers={"Authorization": f"Bearer {token}"},
        files={"file": ("fake.pdf", b"not a real pdf binary", "application/pdf")},
    )
    assert bad_resp.status_code == 422
    assert bad_resp.json()["error"]["code"] == "INVALID_FILE_TYPE"

    # Scanned blank PDF (no text layer)
    scanned_resp = await client.post(
        "/api/v1/resume/upload",
        headers={"Authorization": f"Bearer {token}"},
        files={"file": ("scanned.pdf", _create_blank_pdf_bytes(), "application/pdf")},
    )
    assert scanned_resp.status_code == 422
    assert scanned_resp.json()["error"]["code"] == "SCANNED_PDF_UNSUPPORTED"

    # Oversize > 10MB
    oversize_resp = await client.post(
        "/api/v1/resume/upload",
        headers={"Authorization": f"Bearer {token}"},
        files={"file": ("big.pdf", b"%PDF-" + b"0" * MAX_RESUME_SIZE_BYTES, "application/pdf")},
    )
    assert oversize_resp.status_code == 413
    assert oversize_resp.json()["error"]["code"] == "FILE_TOO_LARGE"


async def test_fr013_to_fr015_analyze_resume_via_ai_gateway(client: AsyncClient) -> None:
    user_id = uuid.uuid4()
    supabase_uid = uuid.uuid4()
    resume_id = uuid.uuid4()
    user = User(
        id=user_id,
        supabase_uid=supabase_uid,
        email="resume@careeros.ai",
        full_name="Nguyen Van A",
        user_class="engineer",
        is_active=True,
    )
    resume = Resume(
        id=resume_id,
        user_id=user_id,
        file_name="cv.docx",
        file_url="https://cdn.careeros.ai/resumes/cv.docx",
        r2_object_key="resumes/cv.docx",
        mime_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        file_size_bytes=2048,
        parsed_text="Experienced IT Support & Linux Engineer with AWS IAM and Docker skills.",
        parsed_sections={"experience": "present", "skills": "present"},
        parse_status="parsed",
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )

    mock_db = MagicMock()
    mock_db.scalar = AsyncMock(side_effect=[user, resume])
    mock_db.add = MagicMock()
    mock_db.flush = AsyncMock()
    mock_db.commit = AsyncMock()

    ai_payload = {
        "ats_score": 84,
        "score_breakdown": {"keywords": 82, "formatting": 90, "impact": 78, "completeness": 86},
        "summary": "Strong IT Support & Linux specialist transitioning to Cloud Security.",
        "extracted_skills": ["Linux", "AWS IAM", "Docker", "Bash"],
        "strengths": [
            "Clear technical stack alignment",
            "Concise formatting",
            "Relevant infrastructure hands-on work",
        ],
        "weaknesses": [
            "Missing quantified SLA metrics",
            "No Terraform or IaC keywords",
            "Missing certifications section",
        ],
        "recommendations": [
            {
                "priority": "high",
                "section": "experience",
                "suggestion": "Add quantified uptime/SLA numbers for managed Linux servers.",
            },
            {
                "priority": "medium",
                "section": "skills",
                "suggestion": "Highlight IAM policy automation and SIEM tooling.",
            },
            {
                "priority": "low",
                "section": "certifications",
                "suggestion": "Include target or in-progress AWS Security certification.",
            },
        ],
    }
    fake_gpt5 = FakeProvider(AIProviderName.OPENAI, ai_payload)
    gateway = AIGatewayService(
        providers={
            AIProviderName.OPENAI: fake_gpt5,
            AIProviderName.ANTHROPIC: fake_gpt5,
            AIProviderName.GOOGLE: fake_gpt5,
            AIProviderName.OLLAMA: fake_gpt5,
        }
    )

    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_resume_service] = lambda: ResumeService(
        storage_client=MagicMock(),
        ai_gateway=gateway,
    )

    token = _make_jwt(str(supabase_uid))
    resp = await client.post(
        "/api/v1/resume/analyze",
        headers={"Authorization": f"Bearer {token}"},
        json={"resume_id": str(resume_id), "target_role": "Cloud Security Engineer"},
    )

    assert resp.status_code == 200
    data = resp.json()["data"]
    assert data["ats_score"] == 84
    assert len(data["extracted_skills"]) == 4
    assert len(data["strengths"]) >= 3
    assert len(data["weaknesses"]) >= 3
    assert len(data["recommendations"]) >= 3
    assert data["latency_ms"] < 10000
