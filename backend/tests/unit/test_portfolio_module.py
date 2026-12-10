import json
import uuid
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, MagicMock, patch

import jwt
import pytest
from httpx import AsyncClient

from app.core.config import get_settings
from app.core.database import get_db
from app.core.i18n import OutputLanguage
from app.main import app
from app.modules.ai_gateway.providers.base import BaseAIProvider
from app.modules.ai_gateway.schemas import AIProviderName, ProviderCallResult
from app.modules.ai_gateway.service import AIGatewayService
from app.modules.auth.models import User
from app.modules.auth.schemas import UserClass
from app.modules.portfolio.models import Portfolio
from app.modules.portfolio.pdf_qr import generate_portfolio_pdf, generate_qr_code_png
from app.modules.portfolio.router import ai_portfolio_rate_limit, get_portfolio_service
from app.modules.portfolio.schemas import PortfolioContentLLMOutput, PortfolioTemplate
from app.modules.portfolio.service import PortfolioService
from app.modules.profile.schemas import ProfileResponse, SkillItem, SkillProficiency
from app.modules.subscription.quota import require_ai_quota


def _make_jwt(subject: str) -> str:
    settings = get_settings()
    return jwt.encode(
        {
            "sub": subject,
            "email": "portfolio@careeros.ai",
            "exp": datetime.now(UTC) + timedelta(hours=1),
        },
        settings.supabase_jwt_secret,
        algorithm=settings.jwt_algorithm,
    )


def _sample_portfolio_content() -> dict[str, object]:
    return {
        "hero_title": "Systems & Cloud Security Engineer",
        "hero_subtitle": "Hardening enterprise Linux & AWS infrastructure at 99.95% SLA.",
        "about": (
            "Hands-on engineer with 5+ years operating enterprise infrastructure, "
            "automating IAM least-privilege guardrails, and modernizing observability."
        ),
        "core_skills": ["Linux", "AWS IAM", "Terraform", "Docker", "Python"],
        "highlights": [
            {"metric": "99.95%", "label": "Production Infrastructure Uptime"},
            {"metric": "300+", "label": "Managed Enterprise Endpoints"},
        ],
        "projects": [
            {
                "name": "Zero-Trust IAM Terraform Baseline",
                "role": "Lead Engineer",
                "summary": "Automated multi-account AWS IAM roles and SCP guardrails.",
                "impact": "Cut manual access provisioning time by 70%.",
                "technologies": ["Terraform", "AWS IAM", "GitHub Actions"],
            },
            {
                "name": "Centralized Linux SIEM Pipeline",
                "role": "Systems Engineer",
                "summary": "Built automated log shipping and alerting for 120 Linux hosts.",
                "impact": "Reduced incident MTTR from 45m to 8m.",
                "technologies": ["Linux", "Prometheus", "Grafana"],
            },
        ],
        "call_to_action": "Open to Cloud Security & Platform Engineering roles.",
    }


def _sample_profile() -> ProfileResponse:
    return ProfileResponse(
        full_name="Nguyễn Văn A",
        title="Cloud Security Engineer",
        user_class=UserClass.ENGINEER,
        current_role="IT Support",
        target_role="Cloud Security Engineer",
        location="Ho Chi Minh City",
        skills=[SkillItem(name="Linux", proficiency=SkillProficiency.ADVANCED)],
        completeness_score=85,
    )


class FakeClaudeProvider(BaseAIProvider):
    provider_name = AIProviderName.ANTHROPIC

    async def generate_json(
        self,
        *,
        model: str,
        system_prompt: str,
        user_prompt: str,
        timeout_seconds: float,
    ) -> ProviderCallResult:
        return ProviderCallResult(
            provider=AIProviderName.ANTHROPIC,
            model=model,
            raw_text=json.dumps(_sample_portfolio_content()),
            prompt_tokens=450,
            completion_tokens=650,
            latency_ms=1400,
        )


@pytest.fixture(autouse=True)
def reset_overrides():
    async def noop_rl() -> None:
        return None

    app.dependency_overrides[ai_portfolio_rate_limit] = noop_rl
    app.dependency_overrides[require_ai_quota] = noop_rl
    yield
    app.dependency_overrides.clear()


def test_fr020_and_fr021_pdf_and_qr_bytes_are_valid() -> None:
    content = PortfolioContentLLMOutput.model_validate(_sample_portfolio_content())
    for lang in (OutputLanguage.VI, OutputLanguage.EN):
        pdf_bytes = generate_portfolio_pdf(
            full_name="Nguyễn Văn A",
            template="engineer",
            content=content,
            portfolio_url="https://careeros.ai/p/nguyen-van-a",
            experiences=[],
            certifications=[],
            language=lang,
        )
        assert pdf_bytes.startswith(b"%PDF-")
        assert len(pdf_bytes) > 500

    qr_bytes = generate_qr_code_png("https://careeros.ai/p/nguyen-van-a")
    assert qr_bytes.startswith(b"\x89PNG\r\n\x1a\n")
    assert len(qr_bytes) > 200


@pytest.mark.parametrize("template", [t.value for t in PortfolioTemplate])
async def test_fr019_generate_all_4_templates_returns_urls(
    client: AsyncClient,
    template: str,
) -> None:
    user_id = uuid.uuid4()
    supabase_uid = uuid.uuid4()
    user = User(
        id=user_id,
        supabase_uid=supabase_uid,
        email="portfolio@careeros.ai",
        full_name="Nguyễn Văn A",
        user_class="engineer",
        is_active=True,
    )

    mock_db = MagicMock()
    mock_db.scalar = AsyncMock(side_effect=[user, None])
    mock_db.add = MagicMock()
    mock_db.flush = AsyncMock()
    mock_db.commit = AsyncMock()

    mock_storage = MagicMock()
    mock_storage.upload_bytes.side_effect = [
        "https://cdn.careeros.ai/portfolios/p1/portfolio.pdf",
        "https://cdn.careeros.ai/portfolios/p1/qr.png",
    ]
    claude = FakeClaudeProvider()
    gateway = AIGatewayService(
        providers={
            AIProviderName.OPENAI: claude,
            AIProviderName.ANTHROPIC: claude,
            AIProviderName.GOOGLE: claude,
            AIProviderName.OLLAMA: claude,
        }
    )

    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_portfolio_service] = lambda: PortfolioService(
        ai_gateway=gateway,
        storage_client=mock_storage,
    )

    with patch(
        "app.modules.portfolio.service.ProfileService.get_full_profile",
        new=AsyncMock(return_value=_sample_profile()),
    ):
        token = _make_jwt(str(supabase_uid))
        resp = await client.post(
            "/api/v1/portfolio/generate",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "template": template,
                "slug": f"nguyen-van-a-{template.replace('_', '-')}",
                "language": "en",
            },
        )

    assert resp.status_code == 201
    data = resp.json()["data"]
    assert data["template"] == template
    assert data["content"]["language"] == "en"
    assert "/p/nguyen-van-a-" in data["portfolio_url"]
    assert data["pdf_url"].endswith(".pdf")
    assert data["qr_url"].endswith(".png")
    assert mock_storage.upload_bytes.call_count == 2


async def test_fr019_slug_conflict_returns_409_and_public_endpoint_serves_without_jwt(
    client: AsyncClient,
) -> None:
    other_user_id = uuid.uuid4()
    current_user_id = uuid.uuid4()
    supabase_uid = uuid.uuid4()
    current_user = User(
        id=current_user_id,
        supabase_uid=supabase_uid,
        email="me@careeros.ai",
        full_name="Me",
        user_class="engineer",
        is_active=True,
    )
    existing_portfolio = Portfolio(
        id=uuid.uuid4(),
        user_id=other_user_id,
        template="engineer",
        slug="taken-slug",
        portfolio_url="https://careeros.ai/p/taken-slug",
        pdf_url="https://cdn.careeros.ai/p.pdf",
        qr_url="https://cdn.careeros.ai/q.png",
        content=_sample_portfolio_content(),
        is_published=True,
        model_used="claude",
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )

    mock_db = MagicMock()
    mock_db.scalar = AsyncMock(side_effect=[current_user, existing_portfolio])
    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_portfolio_service] = lambda: PortfolioService(
        storage_client=MagicMock()
    )

    token = _make_jwt(str(supabase_uid))
    conflict_resp = await client.post(
        "/api/v1/portfolio/generate",
        headers={"Authorization": f"Bearer {token}"},
        json={"template": "engineer", "slug": "taken-slug"},
    )
    assert conflict_resp.status_code == 409
    assert conflict_resp.json()["error"]["code"] == "SLUG_ALREADY_TAKEN"

    # Public endpoint works without Authorization header
    owner_user = User(
        id=other_user_id,
        email="owner@careeros.ai",
        full_name="Nguyễn Văn A",
        user_class="engineer",
        is_active=True,
    )
    public_db = MagicMock()
    public_db.scalar = AsyncMock(side_effect=[existing_portfolio, owner_user])
    app.dependency_overrides[get_db] = lambda: public_db

    with patch(
        "app.modules.portfolio.service.ProfileService.get_full_profile",
        new=AsyncMock(return_value=_sample_profile()),
    ):
        public_resp = await client.get("/api/v1/portfolio/public/taken-slug")
    assert public_resp.status_code == 200
    assert public_resp.json()["data"]["slug"] == "taken-slug"
