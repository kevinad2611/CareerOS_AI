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
from app.modules.subscription.models import Subscription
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


def _sample_portfolio_content(language: str = "en") -> dict[str, object]:
    if language == "vi":
        return {
            "hero_title": "Kỹ sư Hệ thống & An ninh Đám mây",
            "hero_subtitle": "Vận hành hạ tầng Linux & AWS doanh nghiệp với độ sẵn sàng 99,95%.",
            "localized_location": "TP. Hồ Chí Minh, Việt Nam",
            "about": (
                "Kỹ sư thực chiến với hơn 5 năm vận hành hạ tầng doanh nghiệp, "
                "tự động hóa bảo mật IAM và chuẩn hóa hệ thống giám sát tập trung."
            ),
            "core_skills": ["Linux", "AWS IAM", "Terraform", "Docker", "Python"],
            "highlights": [
                {"metric": "99,95%", "label": "Độ ổn định hạ tầng vận hành"},
                {"metric": "300+", "label": "Thiết bị đầu cuối quản trị"},
            ],
            "projects": [
                {
                    "name": "Chuẩn hóa IAM Zero-Trust với Terraform",
                    "role": "Kỹ sư phụ trách",
                    "summary": "Tự động hóa phân quyền AWS IAM đa tài khoản và kiểm soát tuân thủ.",
                    "impact": "Giảm 70% thời gian cấp quyền thủ công.",
                    "technologies": ["Terraform", "AWS IAM", "GitHub Actions"],
                },
                {
                    "name": "Hệ thống Giám sát Nhật ký Tập trung Linux",
                    "role": "Kỹ sư Hệ thống",
                    "summary": "Xây dựng luồng thu thập log và cảnh báo cho 120 máy chủ Linux.",
                    "impact": "Giảm thời gian xử lý sự cố từ 45 phút xuống 8 phút.",
                    "technologies": ["Linux", "Prometheus", "Grafana"],
                },
            ],
            "experiences": [
                {
                    "position": "Chuyên viên Hạ tầng & Bảo mật",
                    "company": "Công ty TNHH ABC Việt Nam",
                    "start_date": "2021-01-01",
                    "end_date": None,
                    "is_current": True,
                    "description": (
                        "Quản trị hệ thống máy chủ, bảo mật mạng và tự động hóa triển khai."
                    ),
                }
            ],
            "educations": [
                {
                    "degree": "Kỹ sư Công nghệ thông tin",
                    "field_of_study": "Mạng máy tính & Truyền thông",
                    "institution": "Đại học Bách khoa TP.HCM",
                    "start_year": 2016,
                    "end_year": 2020,
                }
            ],
            "certifications": [
                {
                    "name": "AWS Certified Solutions Architect",
                    "issuer": "Amazon Web Services",
                    "issue_date": "2024-05-01",
                }
            ],
            "call_to_action": "Sẵn sàng trao đổi các cơ hội về Hạ tầng Đám mây và An ninh mạng.",
            "language": "vi",
        }
    return {
        "hero_title": "Systems & Cloud Security Engineer",
        "hero_subtitle": "Hardening enterprise Linux & AWS infrastructure at 99.95% SLA.",
        "localized_location": "Ho Chi Minh City, Vietnam",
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
        "experiences": [
            {
                "position": "Infrastructure & Security Specialist",
                "company": "ABC Vietnam Co., Ltd.",
                "start_date": "2021-01-01",
                "end_date": None,
                "is_current": True,
                "description": "Managed enterprise servers, network security, and automation.",
            }
        ],
        "educations": [
            {
                "degree": "Bachelor of Engineering in Information Technology",
                "field_of_study": "Computer Networks",
                "institution": "Ho Chi Minh City University of Technology",
                "start_year": 2016,
                "end_year": 2020,
            }
        ],
        "certifications": [
            {
                "name": "AWS Certified Solutions Architect",
                "issuer": "Amazon Web Services",
                "issue_date": "2024-05-01",
            }
        ],
        "call_to_action": "Open to Cloud Security & Platform Engineering roles.",
        "language": "en",
    }


def _sample_profile() -> ProfileResponse:
    return ProfileResponse(
        full_name="Nguyễn Văn A",
        title="Cloud Security Engineer",
        user_class=UserClass.ENGINEER,
        current_role="IT Support",
        target_role="Cloud Security Engineer",
        location="Tp. Hồ Chí Minh",
        skills=[SkillItem(name="Linux", proficiency=SkillProficiency.ADVANCED)],
        completeness_score=85,
    )


class FakeClaudeProvider(BaseAIProvider):
    provider_name = AIProviderName.ANTHROPIC

    def __init__(self, language: str = "en") -> None:
        self._language = language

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
            raw_text=json.dumps(_sample_portfolio_content(self._language)),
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
    import io

    from PIL import Image

    avatar_buf = io.BytesIO()
    Image.new("RGB", (256, 256), color=(37, 99, 235)).save(avatar_buf, format="PNG")
    avatar_bytes = avatar_buf.getvalue()

    for lang in (OutputLanguage.VI, OutputLanguage.EN):
        content = PortfolioContentLLMOutput.model_validate(_sample_portfolio_content(lang.value))
        pdf_bytes = generate_portfolio_pdf(
            full_name="Nguyễn Văn A",
            template="engineer",
            content=content,
            portfolio_url=f"https://careeros.ai/p/nguyen-van-a-{lang.value}",
            experiences=content.experiences,
            educations=content.educations,
            certifications=content.certifications,
            language=lang,
            avatar_bytes=avatar_bytes,
            taxonomy_path=(
                "Technology & Data / IT"
                if lang == OutputLanguage.EN
                else "Công nghệ & Dữ liệu / CNTT"
            ),
        )
        assert pdf_bytes.startswith(b"%PDF-")
        assert len(pdf_bytes) > 800

    qr_bytes = generate_qr_code_png("https://careeros.ai/p/nguyen-van-a-vi")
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
    # 1: get_user_by_supabase_uid, 2: existing_for_lang, 3: existing_other_lang, 4: existing_by_slug
    mock_db.scalar = AsyncMock(side_effect=[user, None, None, None])
    mock_db.add = MagicMock()
    mock_db.flush = AsyncMock()
    mock_db.commit = AsyncMock()

    mock_storage = MagicMock()
    mock_storage.upload_bytes.side_effect = [
        "https://cdn.careeros.ai/portfolios/p1/portfolio-en.pdf",
        "https://cdn.careeros.ai/portfolios/p1/qr-en.png",
    ]
    claude = FakeClaudeProvider("en")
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
                "slug": f"nguyen-van-a-{template.replace('_', '-')}-en",
                "language": "en",
            },
        )

    assert resp.status_code == 201
    data = resp.json()["data"]
    assert data["template"] == template
    assert data["language"] == "en"
    assert data["content"]["language"] == "en"
    assert data["content"]["localized_location"] == "Ho Chi Minh City, Vietnam"
    assert len(data["content"]["experiences"]) == 1
    assert len(data["content"]["educations"]) == 1
    assert "/p/nguyen-van-a-" in data["portfolio_url"]
    assert data["pdf_url"].endswith(".pdf")
    assert data["qr_url"].endswith(".png")
    assert mock_storage.upload_bytes.call_count == 2


async def test_fr019_separate_vi_and_en_slug_collision_and_public_alternate_links(
    client: AsyncClient,
) -> None:
    other_user_id = uuid.uuid4()
    current_user_id = uuid.uuid4()
    supabase_uid = uuid.uuid4()
    current_user = User(
        id=current_user_id,
        supabase_uid=supabase_uid,
        email="me@careeros.ai",
        full_name="Nguyễn Văn A",
        user_class="engineer",
        is_active=True,
    )
    own_vi_portfolio = Portfolio(
        id=uuid.uuid4(),
        user_id=current_user_id,
        language="vi",
        template="engineer",
        slug="nguyen-van-a-vi",
        portfolio_url="https://careeros.ai/p/nguyen-van-a-vi",
        pdf_url="https://cdn.careeros.ai/p-vi.pdf",
        qr_url="https://cdn.careeros.ai/q-vi.png",
        content=_sample_portfolio_content("vi"),
        is_published=True,
        model_used="claude",
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )

    premium_sub = Subscription(
        id=uuid.uuid4(),
        user_id=current_user_id,
        plan="premium",
        billing_tier="monthly_premium",
        status="active",
        ai_quota_limit=None,
        started_at=datetime.now(UTC),
        expires_at=datetime.now(UTC) + timedelta(days=30),
    )

    # Attempting to reuse own VI slug for EN version returns 409 (for Monthly Premium user)
    mock_db = MagicMock()
    mock_db.scalar = AsyncMock(
        side_effect=[current_user, None, own_vi_portfolio.id, premium_sub, own_vi_portfolio]
    )
    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_portfolio_service] = lambda: PortfolioService(
        storage_client=MagicMock()
    )

    token = _make_jwt(str(supabase_uid))
    conflict_resp = await client.post(
        "/api/v1/portfolio/generate",
        headers={"Authorization": f"Bearer {token}"},
        json={"template": "engineer", "slug": "nguyen-van-a-vi", "language": "en"},
    )
    assert conflict_resp.status_code == 409
    assert conflict_resp.json()["error"]["code"] == "SLUG_ALREADY_TAKEN"

    # Public endpoint serves without JWT and returns alternate_slugs linking VI & EN
    owner_user = User(
        id=other_user_id,
        email="owner@careeros.ai",
        full_name="Nguyễn Văn A",
        user_class="engineer",
        is_active=True,
    )
    en_portfolio = Portfolio(
        id=uuid.uuid4(),
        user_id=other_user_id,
        language="en",
        template="engineer",
        slug="nguyen-van-a-en",
        portfolio_url="https://careeros.ai/p/nguyen-van-a-en",
        pdf_url="https://cdn.careeros.ai/p-en.pdf",
        qr_url="https://cdn.careeros.ai/q-en.png",
        content=_sample_portfolio_content("en"),
        is_published=True,
        model_used="claude",
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )
    vi_sibling = Portfolio(
        id=uuid.uuid4(),
        user_id=other_user_id,
        language="vi",
        template="manager",
        slug="nguyen-van-a-vi",
        portfolio_url="https://careeros.ai/p/nguyen-van-a-vi",
        pdf_url="https://cdn.careeros.ai/p-vi.pdf",
        qr_url="https://cdn.careeros.ai/q-vi.png",
        content=_sample_portfolio_content("vi"),
        is_published=True,
        model_used="claude",
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )

    public_db = MagicMock()
    public_db.scalar = AsyncMock(side_effect=[en_portfolio, owner_user])
    public_db.commit = AsyncMock()
    scalars_mock = MagicMock()
    scalars_mock.all.return_value = [en_portfolio, vi_sibling]
    public_db.scalars = AsyncMock(return_value=scalars_mock)
    app.dependency_overrides[get_db] = lambda: public_db

    with patch(
        "app.modules.portfolio.service.ProfileService.get_full_profile",
        new=AsyncMock(return_value=_sample_profile()),
    ):
        public_resp = await client.get("/api/v1/portfolio/public/nguyen-van-a-en?src=qr")
    assert public_resp.status_code == 200
    body = public_resp.json()["data"]
    assert body["slug"] == "nguyen-van-a-en"
    assert body["language"] == "en"
    assert body["location"] == "Ho Chi Minh City, Vietnam"
    assert body["alternate_slugs"] == {"en": "nguyen-van-a-en", "vi": "nguyen-van-a-vi"}
    assert en_portfolio.view_count == 1
    assert en_portfolio.qr_scan_count == 1


async def test_p716_bilingual_and_custom_domain_require_monthly_premium(
    client: AsyncClient,
) -> None:
    user_id = uuid.uuid4()
    supabase_uid = uuid.uuid4()
    user = User(
        id=user_id,
        supabase_uid=supabase_uid,
        email="free@careeros.ai",
        full_name="Free User",
        user_class="engineer",
        is_active=True,
    )
    job_hunt_sub = Subscription(
        id=uuid.uuid4(),
        user_id=user_id,
        plan="premium",
        billing_tier="job_hunt_pass",
        status="active",
        ai_quota_limit=None,
        started_at=datetime.now(UTC),
        expires_at=datetime.now(UTC) + timedelta(days=14),
    )

    # 1. Job-Hunt Pass user already has VI portfolio -> blocked from adding 2nd EN portfolio (402)
    mock_db = MagicMock()
    mock_db.scalar = AsyncMock(side_effect=[user, None, uuid.uuid4(), job_hunt_sub])
    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_portfolio_service] = lambda: PortfolioService(
        storage_client=MagicMock()
    )
    token = _make_jwt(str(supabase_uid))
    resp = await client.post(
        "/api/v1/portfolio/generate",
        headers={"Authorization": f"Bearer {token}"},
        json={"template": "engineer", "slug": "free-user-en", "language": "en"},
    )
    assert resp.status_code == 402
    assert resp.json()["error"]["code"] == "FEATURE_REQUIRES_PREMIUM"

    # 2. Job-Hunt Pass user blocked from custom domain (402)
    portfolio_id = uuid.uuid4()
    mock_db2 = MagicMock()
    mock_db2.scalar = AsyncMock(side_effect=[user, job_hunt_sub])
    app.dependency_overrides[get_db] = lambda: mock_db2
    domain_resp = await client.patch(
        f"/api/v1/portfolio/{portfolio_id}/custom-domain",
        headers={"Authorization": f"Bearer {token}"},
        json={"custom_domain": "portfolio.example.vn"},
    )
    assert domain_resp.status_code == 402
    assert domain_resp.json()["error"]["code"] == "FEATURE_REQUIRES_PREMIUM"

    # 3. Monthly Premium user can attach custom domain (200)
    monthly_sub = Subscription(
        id=uuid.uuid4(),
        user_id=user_id,
        plan="premium",
        billing_tier="monthly_premium",
        status="active",
        ai_quota_limit=None,
        started_at=datetime.now(UTC),
        expires_at=datetime.now(UTC) + timedelta(days=30),
    )
    portfolio_row = Portfolio(
        id=portfolio_id,
        user_id=user_id,
        language="vi",
        template="engineer",
        slug="pro-user-vi",
        portfolio_url="https://careeros.ai/p/pro-user-vi",
        pdf_url="https://cdn.careeros.ai/p.pdf",
        qr_url="https://cdn.careeros.ai/q.png",
        content=_sample_portfolio_content("vi"),
        is_published=True,
        model_used="claude",
        view_count=12,
        qr_scan_count=4,
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )
    mock_db3 = MagicMock()
    mock_db3.scalar = AsyncMock(side_effect=[user, monthly_sub, portfolio_row, None])
    mock_db3.add = MagicMock()
    mock_db3.flush = AsyncMock()
    mock_db3.commit = AsyncMock()
    app.dependency_overrides[get_db] = lambda: mock_db3

    ok_resp = await client.patch(
        f"/api/v1/portfolio/{portfolio_id}/custom-domain",
        headers={"Authorization": f"Bearer {token}"},
        json={"custom_domain": "https://portfolio.example.vn/"},
    )
    assert ok_resp.status_code == 200
    assert ok_resp.json()["data"]["custom_domain"] == "portfolio.example.vn"
    assert ok_resp.json()["data"]["view_count"] == 12
    assert ok_resp.json()["data"]["qr_scan_count"] == 4
