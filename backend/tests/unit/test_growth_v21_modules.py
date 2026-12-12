import json
import uuid
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, MagicMock, patch

import jwt
import pytest
from httpx import AsyncClient

from app.core.config import get_settings
from app.core.database import get_db
from app.main import app
from app.modules.ai_gateway.providers.base import BaseAIProvider
from app.modules.ai_gateway.schemas import AIProviderName, ProviderCallResult
from app.modules.ai_gateway.service import AIGatewayService
from app.modules.auth.models import User
from app.modules.auth.schemas import UserClass
from app.modules.interview.router import ai_interview_rate_limit, get_interview_service
from app.modules.interview.service import InterviewService
from app.modules.learning.router import ai_learning_rate_limit, get_learning_service
from app.modules.learning.service import LearningService
from app.modules.linkedin.router import ai_linkedin_rate_limit, get_linkedin_service
from app.modules.linkedin.service import LinkedInService
from app.modules.profile.schemas import ProfileResponse, SkillItem, SkillProficiency
from app.modules.referral.models import ReferralAccount
from app.modules.resume.router import ai_resume_rate_limit, get_resume_service
from app.modules.resume.service import ResumeService
from app.modules.salary.router import ai_salary_rate_limit, get_salary_service
from app.modules.salary.service import SalaryService
from app.modules.subscription.models import Subscription
from app.modules.subscription.quota import require_ai_quota


def _make_jwt(subject: str) -> str:
    settings = get_settings()
    return jwt.encode(
        {
            "sub": subject,
            "email": "growth@careeros.ai",
            "exp": datetime.now(UTC) + timedelta(hours=1),
        },
        settings.supabase_jwt_secret,
        algorithm=settings.jwt_algorithm,
    )


def _make_subscription(user_id: uuid.UUID, tier: str) -> Subscription:
    is_paid = tier != "free"
    return Subscription(
        id=uuid.uuid4(),
        user_id=user_id,
        plan="premium" if is_paid else "free",
        billing_tier=tier,
        status="active",
        ai_quota_limit=None if is_paid else 5,
        bonus_ai_credits=0,
        started_at=datetime.now(UTC),
        expires_at=datetime.now(UTC) + timedelta(days=30) if is_paid else None,
    )


def _sample_profile() -> ProfileResponse:
    return ProfileResponse(
        full_name="Tran Manh Hung",
        title="IT Infrastructure Specialist",
        user_class=UserClass.IT_MANAGER,
        current_role="IT/OT Specialist",
        target_role="IT Manager",
        location="Ho Chi Minh City, Vietnam",
        skills=[SkillItem(name="Microsoft 365", proficiency=SkillProficiency.ADVANCED)],
        completeness_score=85,
    )


class FakeJSONProvider(BaseAIProvider):
    provider_name = AIProviderName.OPENAI

    def __init__(self, payload: dict[str, object]) -> None:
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
            provider=AIProviderName.OPENAI,
            model=model,
            raw_text=json.dumps(self._payload),
            prompt_tokens=300,
            completion_tokens=500,
            latency_ms=1100,
        )


def _gateway_returning(payload: dict[str, object]) -> AIGatewayService:
    p = FakeJSONProvider(payload)
    return AIGatewayService(
        providers={
            AIProviderName.OPENAI: p,
            AIProviderName.ANTHROPIC: p,
            AIProviderName.GOOGLE: p,
            AIProviderName.OLLAMA: p,
        }
    )


@pytest.fixture(autouse=True)
def reset_overrides():
    async def noop() -> None:
        return None

    app.dependency_overrides[require_ai_quota] = noop
    app.dependency_overrides[ai_interview_rate_limit] = noop
    app.dependency_overrides[ai_salary_rate_limit] = noop
    app.dependency_overrides[ai_resume_rate_limit] = noop
    app.dependency_overrides[ai_linkedin_rate_limit] = noop
    app.dependency_overrides[ai_learning_rate_limit] = noop
    yield
    app.dependency_overrides.clear()


async def test_r20_interview_create_session_returns_questions(client: AsyncClient) -> None:
    sub_uid = uuid.uuid4()
    user = User(
        id=uuid.uuid4(),
        supabase_uid=sub_uid,
        email="interview@careeros.ai",
        full_name="Hung",
        user_class="it_manager",
        is_active=True,
    )
    db = MagicMock()
    db.scalar = AsyncMock(side_effect=[user, _make_subscription(user.id, "professional")])
    db.add = MagicMock()
    db.flush = AsyncMock()
    db.commit = AsyncMock()

    payload = {
        "questions": [
            {
                "category": "Leadership",
                "question_text": "Tell me how you aligned IT and OT teams during an outage.",
                "expected_competency": "Cross-functional Incident Leadership",
                "sample_outline": "Use STAR: outage scope, coordination plan, SLA recovery.",
            },
            {
                "category": "Budgeting",
                "question_text": "How do you prioritize CAPEX vs OPEX for cloud migration?",
                "expected_competency": "IT Financial Governance",
                "sample_outline": "Quantify TCO, ROI payback period, and risk controls.",
            },
            {
                "category": "Security",
                "question_text": "How would you enforce Zero Trust across a factory network?",
                "expected_competency": "OT/IT Security Architecture",
                "sample_outline": "Segmentation, Entra ID MFA, SIEM monitoring, patching SLA.",
            },
        ]
    }
    app.dependency_overrides[get_db] = lambda: db
    app.dependency_overrides[get_interview_service] = lambda: InterviewService(
        ai_gateway=_gateway_returning(payload)
    )

    with patch(
        "app.modules.interview.service.ProfileService.get_full_profile",
        new=AsyncMock(return_value=_sample_profile()),
    ):
        resp = await client.post(
            "/api/v1/interview/sessions",
            headers={"Authorization": f"Bearer {_make_jwt(str(sub_uid))}"},
            json={
                "target_role": "IT Manager",
                "interview_type": "leadership",
                "difficulty": "manager",
                "question_count": 3,
                "language": "en",
            },
        )
    assert resp.status_code == 201
    data = resp.json()["data"]
    assert data["interview_type"] == "leadership"
    assert len(data["questions"]) == 3


async def test_r21_salary_intelligence_generates_benchmark_and_skill_roi(
    client: AsyncClient,
) -> None:
    sub_uid = uuid.uuid4()
    user = User(
        id=uuid.uuid4(),
        supabase_uid=sub_uid,
        email="salary@careeros.ai",
        full_name="Hung",
        user_class="it_manager",
        is_active=True,
    )
    prof_sub = _make_subscription(user.id, "professional")
    db = MagicMock()
    db.scalar = AsyncMock(side_effect=[user, prof_sub, prof_sub])
    db.add = MagicMock()
    db.flush = AsyncMock()
    db.commit = AsyncMock()

    salary_payload = {
        "min_monthly": 45000000,
        "median_monthly": 65000000,
        "p75_monthly": 85000000,
        "max_monthly": 110000000,
        "market_summary": (
            "Strong enterprise demand for hybrid IT/OT infrastructure managers in HCMC."
        ),
        "skill_roi": [
            {
                "skill_name": "Cloud FinOps & IT Budgeting",
                "estimated_uplift_pct": 18,
                "estimated_uplift_monthly": 12000000,
                "learning_months": 3,
                "demand_score": 92,
                "rationale": "Direct P&L visibility separates senior specialists from managers.",
            },
            {
                "skill_name": "ISO 27001 / IEC 62443 Governance",
                "estimated_uplift_pct": 15,
                "estimated_uplift_monthly": 10000000,
                "learning_months": 4,
                "demand_score": 88,
                "rationale": "FDI manufacturers pay a strong premium for security audit leaders.",
            },
            {
                "skill_name": "ITIL 4 Service Management",
                "estimated_uplift_pct": 12,
                "estimated_uplift_monthly": 8000000,
                "learning_months": 2,
                "demand_score": 85,
                "rationale": "Standardizes SLA governance across multi-site operations.",
            },
        ],
        "promotion_forecast": {
            "next_role": "IT Infrastructure Manager",
            "estimated_months": 12,
            "readiness_probability": 74,
            "expected_salary_jump_pct": 28,
            "key_accelerators": ["Lead annual IT budget planning", "Complete ISO 27001 audit"],
        },
        "compensation_trends": [
            {"year": 2024, "median_monthly": 56000000, "yoy_growth_pct": 6.5},
            {"year": 2025, "median_monthly": 60000000, "yoy_growth_pct": 7.1},
            {"year": 2026, "median_monthly": 65000000, "yoy_growth_pct": 8.3},
            {"year": 2027, "median_monthly": 70000000, "yoy_growth_pct": 7.7},
        ],
        "negotiation_tips": [
            "Anchor on P75 compensation backed by multi-site uptime KPIs.",
            "Quantify vendor contract savings in VND terms.",
            "Include certification sponsorship in total compensation.",
        ],
    }
    app.dependency_overrides[get_db] = lambda: db
    app.dependency_overrides[get_salary_service] = lambda: SalaryService(
        ai_gateway=_gateway_returning(salary_payload)
    )

    with patch(
        "app.modules.salary.service.ProfileService.get_full_profile",
        new=AsyncMock(return_value=_sample_profile()),
    ):
        resp = await client.post(
            "/api/v1/salary/analyze",
            headers={"Authorization": f"Bearer {_make_jwt(str(sub_uid))}"},
            json={
                "role_title": "IT Manager",
                "seniority_level": "manager",
                "location": "Ho Chi Minh City, Vietnam",
                "language": "en",
            },
        )
    assert resp.status_code == 201
    data = resp.json()["data"]
    assert data["median_monthly"] == 65000000
    assert len(data["skill_roi"]) == 3
    assert data["promotion_forecast"]["next_role"] == "IT Infrastructure Manager"


async def test_r22_cover_letter_and_r23_linkedin_and_r24_learning(client: AsyncClient) -> None:
    sub_uid = uuid.uuid4()
    user = User(
        id=uuid.uuid4(),
        supabase_uid=sub_uid,
        email="all@careeros.ai",
        full_name="Hung",
        user_class="it_manager",
        is_active=True,
    )
    token = _make_jwt(str(sub_uid))

    # 1. Cover Letter (R2.2)
    db1 = MagicMock()
    db1.scalar = AsyncMock(return_value=user)
    db1.add = MagicMock()
    db1.flush = AsyncMock()
    db1.commit = AsyncMock()
    cl_payload = {
        "subject_line": "Application for IT Manager — Tran Manh Hung",
        "content_markdown": (
            "Dear Hiring Team,\n\n"
            "With extensive hands-on leadership across Microsoft 365, enterprise infrastructure, "
            "and OT manufacturing support, I am excited to apply for the IT Manager role. "
            "I look forward to contributing reliable operations and measurable governance.\n\n"
            "Best regards,\nTran Manh Hung"
        ),
        "key_highlights": [
            "Enterprise Microsoft 365 & hybrid identity administration",
            "Cross-functional IT/OT manufacturing reliability",
        ],
    }
    app.dependency_overrides[get_db] = lambda: db1
    app.dependency_overrides[get_resume_service] = lambda: ResumeService(
        ai_gateway=_gateway_returning(cl_payload),
        storage_client=MagicMock(),
    )
    with patch(
        "app.modules.resume.service.ProfileService.get_full_profile",
        new=AsyncMock(return_value=_sample_profile()),
    ):
        cl_resp = await client.post(
            "/api/v1/resume/cover-letter",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "company_name": "ECCO Vietnam",
                "job_title": "IT Manager",
                "job_description": (
                    "Lead enterprise IT operations, Microsoft 365, and factory OT reliability."
                ),
                "tone": "executive",
                "language": "en",
            },
        )
    assert cl_resp.status_code == 201
    assert "IT Manager" in cl_resp.json()["data"]["subject_line"]

    # 2. LinkedIn Import Text & Diff (R2.3 — Premium Tháng+)
    prem_sub = _make_subscription(user.id, "monthly_premium")
    db2 = MagicMock()
    db2.scalar = AsyncMock(side_effect=[user, prem_sub])
    db2.add = MagicMock()
    db2.flush = AsyncMock()
    db2.commit = AsyncMock()
    li_payload = {
        "headline": "IT Infrastructure Manager",
        "location": "Ho Chi Minh City, Vietnam",
        "summary": "Experienced IT infrastructure and manufacturing OT leader.",
        "skills": ["Microsoft 365", "ITIL 4", "Azure AD"],
        "experiences": [],
        "educations": [],
        "certifications": [],
    }
    app.dependency_overrides[get_db] = lambda: db2
    app.dependency_overrides[get_linkedin_service] = lambda: LinkedInService(
        ai_gateway=_gateway_returning(li_payload)
    )
    with patch(
        "app.modules.linkedin.service.ProfileService.get_full_profile",
        new=AsyncMock(return_value=_sample_profile()),
    ):
        li_resp = await client.post(
            "/api/v1/linkedin/import-text",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "linkedin_url": "https://linkedin.com/in/tranmanhhung",
                "profile_text": (
                    "Tran Manh Hung - IT Infrastructure Manager in Ho Chi Minh City. "
                    "Skills: Microsoft 365, ITIL 4, Azure AD. 10+ years IT/OT leadership."
                ),
            },
        )
    assert li_resp.status_code == 201
    assert li_resp.json()["data"]["diff_summary"]["new_skills"] == ["ITIL 4", "Azure AD"]

    # 3. Learning Recommendations (R2.4 — Premium Tháng+)
    db3 = MagicMock()
    db3.scalar = AsyncMock(side_effect=[user, prem_sub, None])
    db3.add = MagicMock()
    db3.flush = AsyncMock()
    db3.commit = AsyncMock()
    learn_payload = {
        "summary": "Focused upskilling path toward IT Manager certification & cloud governance.",
        "items": [
            {
                "item_type": "certification",
                "title": "Microsoft Certified: Azure Administrator Associate (AZ-104)",
                "provider": "Microsoft Learn",
                "target_skill": "Azure Cloud",
                "difficulty": "Intermediate",
                "estimated_hours": 40,
                "url": "https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/",
                "rationale": "Validates cloud governance and identity management expertise.",
            },
            {
                "item_type": "course",
                "title": "IT Financial Management & Cloud FinOps",
                "provider": "Coursera",
                "target_skill": "IT Budgeting",
                "difficulty": "Intermediate",
                "estimated_hours": 18,
                "url": "https://www.coursera.org/search?query=IT+Financial+Management",
                "rationale": "Builds CAPEX/OPEX budgeting capability for manager interviews.",
            },
            {
                "item_type": "certification",
                "title": "AWS Cloud Practitioner / Solutions Architect",
                "provider": "AWS Skill Builder",
                "target_skill": "Multi-Cloud",
                "difficulty": "Intermediate",
                "estimated_hours": 35,
                "url": "https://explore.skillbuilder.aws/",
                "rationale": "Broadens hybrid cloud architecture vocabulary.",
            },
            {
                "item_type": "project",
                "title": "Build 3-Year Enterprise IT Budget & SLA Dashboard",
                "provider": "Udemy",
                "target_skill": "Executive Reporting",
                "difficulty": "Advanced",
                "estimated_hours": 12,
                "url": "https://www.udemy.com/courses/search/?q=Power+BI+Executive+Dashboard",
                "rationale": "Demonstrates measurable leadership artifacts in Portfolio.",
            },
        ],
    }
    app.dependency_overrides[get_db] = lambda: db3
    app.dependency_overrides[get_learning_service] = lambda: LearningService(
        ai_gateway=_gateway_returning(learn_payload)
    )
    with patch(
        "app.modules.learning.service.ProfileService.get_full_profile",
        new=AsyncMock(return_value=_sample_profile()),
    ):
        learn_resp = await client.post(
            "/api/v1/learning/recommendations",
            headers={"Authorization": f"Bearer {token}"},
            json={"target_role": "IT Manager", "language": "en"},
        )
    assert learn_resp.status_code == 201
    assert learn_resp.json()["data"]["total_count"] == 4


async def test_r25_referral_apply_grants_premium_days_and_bonus_credits(
    client: AsyncClient,
) -> None:
    referrer_id = uuid.uuid4()
    referee_id = uuid.uuid4()
    referee_sub_uid = uuid.uuid4()
    referee = User(
        id=referee_id,
        supabase_uid=referee_sub_uid,
        email="newuser@careeros.ai",
        full_name="New User",
        user_class="engineer",
        is_active=True,
    )
    ref_account = ReferralAccount(
        id=uuid.uuid4(),
        user_id=referrer_id,
        referral_code="CAREER-ABC123",
        total_referrals=0,
        total_premium_days_earned=0,
        total_bonus_credits_earned=0,
        created_at=datetime.now(UTC),
    )
    referrer_sub = Subscription(
        id=uuid.uuid4(),
        user_id=referrer_id,
        plan="free",
        billing_tier="free",
        status="active",
        ai_quota_limit=5,
        bonus_ai_credits=0,
        started_at=datetime.now(UTC),
    )
    referee_sub = Subscription(
        id=uuid.uuid4(),
        user_id=referee_id,
        plan="free",
        billing_tier="free",
        status="active",
        ai_quota_limit=5,
        bonus_ai_credits=0,
        started_at=datetime.now(UTC),
    )

    db = MagicMock()
    db.scalar = AsyncMock(side_effect=[referee, ref_account, None, referrer_sub, referee_sub])
    db.add = MagicMock()
    db.flush = AsyncMock()
    db.commit = AsyncMock()
    app.dependency_overrides[get_db] = lambda: db

    resp = await client.post(
        "/api/v1/referral/apply",
        headers={"Authorization": f"Bearer {_make_jwt(str(referee_sub_uid))}"},
        json={"referral_code": "career-abc123"},
    )
    assert resp.status_code == 200
    assert resp.json()["data"]["applied"] is True
    assert resp.json()["data"]["referee_bonus_credits"] == 3
    assert referrer_sub.plan == "premium"
    assert referrer_sub.bonus_ai_credits == 5
    assert referee_sub.bonus_ai_credits == 3
    assert ref_account.total_referrals == 1
    assert ref_account.total_premium_days_earned == 7


@pytest.mark.parametrize("tier", ["free", "job_hunt_pass"])
async def test_p87_free_and_job_hunt_blocked_on_premium_growth_features(
    client: AsyncClient,
    tier: str,
) -> None:
    sub_uid = uuid.uuid4()
    user = User(
        id=uuid.uuid4(),
        supabase_uid=sub_uid,
        email=f"{tier}@careeros.ai",
        full_name="Tester",
        user_class="engineer",
        is_active=True,
    )
    token = _make_jwt(str(sub_uid))
    sub = _make_subscription(user.id, tier)

    # 1. Salary Intelligence -> 402 FEATURE_REQUIRES_PREMIUM
    db_sal = MagicMock()
    db_sal.scalar = AsyncMock(side_effect=[user, sub])
    app.dependency_overrides[get_db] = lambda: db_sal
    sal_resp = await client.post(
        "/api/v1/salary/analyze",
        headers={"Authorization": f"Bearer {token}"},
        json={"role_title": "Backend Engineer", "seniority_level": "mid", "language": "vi"},
    )
    assert sal_resp.status_code == 402
    assert sal_resp.json()["error"]["code"] == "FEATURE_REQUIRES_PREMIUM"

    # 2. LinkedIn Import -> 402 FEATURE_REQUIRES_PREMIUM
    db_li = MagicMock()
    db_li.scalar = AsyncMock(side_effect=[user, sub])
    app.dependency_overrides[get_db] = lambda: db_li
    li_resp = await client.post(
        "/api/v1/linkedin/import-text",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "profile_text": (
                "Senior Backend Engineer with 5 years of Python, FastAPI, and PostgreSQL work."
            )
        },
    )
    assert li_resp.status_code == 402
    assert li_resp.json()["error"]["code"] == "FEATURE_REQUIRES_PREMIUM"

    # 3. Learning Recommendations -> 402 FEATURE_REQUIRES_PREMIUM
    db_learn = MagicMock()
    db_learn.scalar = AsyncMock(side_effect=[user, sub])
    app.dependency_overrides[get_db] = lambda: db_learn
    learn_resp = await client.post(
        "/api/v1/learning/recommendations",
        headers={"Authorization": f"Bearer {token}"},
        json={"target_role": "Backend Engineer", "language": "vi"},
    )
    assert learn_resp.status_code == 402
    assert learn_resp.json()["error"]["code"] == "FEATURE_REQUIRES_PREMIUM"

    # 4. Career Goals -> 402 FEATURE_REQUIRES_PREMIUM
    db_goal = MagicMock()
    db_goal.scalar = AsyncMock(side_effect=[user, sub])
    app.dependency_overrides[get_db] = lambda: db_goal
    goal_resp = await client.post(
        "/api/v1/analytics/goals",
        headers={"Authorization": f"Bearer {token}"},
        json={"title": "Reach Senior Engineer", "category": "promotion", "progress_pct": 25},
    )
    assert goal_resp.status_code == 402
    assert goal_resp.json()["error"]["code"] == "FEATURE_REQUIRES_PREMIUM"


async def test_p87_monthly_premium_vs_professional_boundaries(client: AsyncClient) -> None:
    sub_uid = uuid.uuid4()
    user = User(
        id=uuid.uuid4(),
        supabase_uid=sub_uid,
        email="premium@careeros.ai",
        full_name="Hung",
        user_class="it_manager",
        is_active=True,
    )
    token = _make_jwt(str(sub_uid))
    prem_sub = _make_subscription(user.id, "monthly_premium")

    # 1. Leadership Interview blocked on Monthly Premium -> 402 FEATURE_REQUIRES_PROFESSIONAL
    db_int = MagicMock()
    db_int.scalar = AsyncMock(side_effect=[user, prem_sub])
    app.dependency_overrides[get_db] = lambda: db_int
    int_resp = await client.post(
        "/api/v1/interview/sessions",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "target_role": "IT Manager",
            "interview_type": "leadership",
            "difficulty": "senior",
            "question_count": 3,
            "language": "vi",
        },
    )
    assert int_resp.status_code == 402
    assert int_resp.json()["error"]["code"] == "FEATURE_REQUIRES_PROFESSIONAL"

    # 2. Voice Interview blocked on Monthly Premium -> 402 FEATURE_REQUIRES_PROFESSIONAL
    db_voice = MagicMock()
    db_voice.scalar = AsyncMock(side_effect=[user, prem_sub])
    app.dependency_overrides[get_db] = lambda: db_voice
    voice_resp = await client.post(
        "/api/v1/interview/sessions",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "target_role": "IT Specialist",
            "interview_type": "voice",
            "difficulty": "mid",
            "question_count": 3,
            "language": "vi",
        },
    )
    assert voice_resp.status_code == 402
    assert voice_resp.json()["error"]["code"] == "FEATURE_REQUIRES_PROFESSIONAL"

    # 3. Manager Salary blocked on Monthly Premium -> 402 FEATURE_REQUIRES_PROFESSIONAL
    db_sal_mgr = MagicMock()
    db_sal_mgr.scalar = AsyncMock(side_effect=[user, prem_sub, prem_sub])
    app.dependency_overrides[get_db] = lambda: db_sal_mgr
    mgr_resp = await client.post(
        "/api/v1/salary/analyze",
        headers={"Authorization": f"Bearer {token}"},
        json={"role_title": "IT Manager", "seniority_level": "manager", "language": "vi"},
    )
    assert mgr_resp.status_code == 402
    assert mgr_resp.json()["error"]["code"] == "FEATURE_REQUIRES_PROFESSIONAL"

    # 4. Mid Salary ALLOWED on Monthly Premium, with executive_locked=True & masked forecast
    salary_payload = {
        "min_monthly": 22000000,
        "median_monthly": 32000000,
        "p75_monthly": 42000000,
        "max_monthly": 55000000,
        "market_summary": "Healthy Vietnam market demand for mid-level engineers.",
        "skill_roi": [
            {
                "skill_name": "Cloud Architecture",
                "estimated_uplift_pct": 18,
                "estimated_uplift_monthly": 6000000,
                "learning_months": 3,
                "demand_score": 90,
                "rationale": "Strong enterprise cloud migration demand.",
            },
            {
                "skill_name": "Kubernetes",
                "estimated_uplift_pct": 14,
                "estimated_uplift_monthly": 4500000,
                "learning_months": 3,
                "demand_score": 85,
                "rationale": "Standardizes production container orchestration.",
            },
            {
                "skill_name": "System Security",
                "estimated_uplift_pct": 12,
                "estimated_uplift_monthly": 4000000,
                "learning_months": 2,
                "demand_score": 82,
                "rationale": "Valued across fintech and manufacturing enterprises.",
            },
        ],
        "promotion_forecast": {
            "next_role": "Senior Engineer",
            "estimated_months": 12,
            "readiness_probability": 70,
            "expected_salary_jump_pct": 25,
            "key_accelerators": ["Own service architecture", "Lead production reliability"],
        },
        "compensation_trends": [
            {"year": 2024, "median_monthly": 28000000, "yoy_growth_pct": 6.0},
            {"year": 2025, "median_monthly": 30000000, "yoy_growth_pct": 7.1},
            {"year": 2026, "median_monthly": 32000000, "yoy_growth_pct": 6.7},
            {"year": 2027, "median_monthly": 35000000, "yoy_growth_pct": 9.4},
        ],
        "negotiation_tips": [
            "Benchmark against P75.",
            "Document uptime improvements.",
            "Request learning budget.",
        ],
    }
    db_sal_mid = MagicMock()
    db_sal_mid.scalar = AsyncMock(side_effect=[user, prem_sub])
    db_sal_mid.add = MagicMock()
    db_sal_mid.flush = AsyncMock()
    db_sal_mid.commit = AsyncMock()
    app.dependency_overrides[get_db] = lambda: db_sal_mid
    app.dependency_overrides[get_salary_service] = lambda: SalaryService(
        ai_gateway=_gateway_returning(salary_payload)
    )
    with patch(
        "app.modules.salary.service.ProfileService.get_full_profile",
        new=AsyncMock(return_value=_sample_profile()),
    ):
        mid_resp = await client.post(
            "/api/v1/salary/analyze",
            headers={"Authorization": f"Bearer {token}"},
            json={"role_title": "IT Specialist", "seniority_level": "mid", "language": "en"},
        )
    assert mid_resp.status_code == 201
    mid_data = mid_resp.json()["data"]
    assert mid_data["executive_locked"] is True
    assert mid_data["promotion_forecast"] is None
    assert mid_data["negotiation_tips"] == []
    assert len(mid_data["skill_roi"]) == 3


async def test_p88_referral_get_dashboard_returns_share_url_without_500(
    client: AsyncClient,
) -> None:
    sub_uid = uuid.uuid4()
    user = User(
        id=uuid.uuid4(),
        supabase_uid=sub_uid,
        email="refme@careeros.ai",
        full_name="Ref Owner",
        user_class="engineer",
        is_active=True,
    )
    ref_account = ReferralAccount(
        id=uuid.uuid4(),
        user_id=user.id,
        referral_code="CAREER-99AA88",
        total_referrals=0,
        total_premium_days_earned=0,
        total_bonus_credits_earned=0,
        created_at=datetime.now(UTC),
    )
    empty_scalars = MagicMock()
    empty_scalars.all.return_value = []

    db = MagicMock()
    db.scalar = AsyncMock(side_effect=[user, ref_account, None])
    db.scalars = AsyncMock(return_value=empty_scalars)
    db.commit = AsyncMock()
    app.dependency_overrides[get_db] = lambda: db

    resp = await client.get(
        "/api/v1/referral/me",
        headers={"Authorization": f"Bearer {_make_jwt(str(sub_uid))}"},
    )
    assert resp.status_code == 200
    data = resp.json()["data"]
    assert data["referral_code"] == "CAREER-99AA88"
    assert data["share_url"].endswith("/register?ref=CAREER-99AA88")


async def test_p88_analytics_overview_masks_success_and_alerts_for_free_tier(
    client: AsyncClient,
) -> None:
    sub_uid = uuid.uuid4()
    user = User(
        id=uuid.uuid4(),
        supabase_uid=sub_uid,
        email="freeanalytics@careeros.ai",
        full_name="Free User",
        user_class="engineer",
        is_active=True,
    )
    free_sub = _make_subscription(user.id, "free")

    empty_scalars = MagicMock()
    empty_scalars.all.return_value = []
    empty_exec = MagicMock()
    empty_exec.all.return_value = []

    db = MagicMock()
    # Auth user -> subscription -> 5 latest models (analysis, roadmap, gap, interview, salary)
    # -> event_count -> ai_count
    db.scalar = AsyncMock(side_effect=[user, free_sub, None, None, None, None, None, 1, 1])
    db.scalars = AsyncMock(return_value=empty_scalars)
    db.execute = AsyncMock(return_value=empty_exec)
    db.add = MagicMock()
    db.commit = AsyncMock()
    app.dependency_overrides[get_db] = lambda: db

    with patch(
        "app.modules.analytics.service.ProfileService.get_full_profile",
        new=AsyncMock(return_value=_sample_profile()),
    ):
        resp = await client.get(
            "/api/v1/analytics/overview",
            headers={"Authorization": f"Bearer {_make_jwt(str(sub_uid))}"},
        )
    assert resp.status_code == 200
    data = resp.json()["data"]
    assert data["analytics_full_locked"] is True
    assert data["health_score"] > 0
    assert data["monthly_growth_sessions"] == 1
    assert data["success_score"] is None
    assert data["success_breakdown"] is None
    assert data["alerts"] == []
    assert data["goals"] == []


async def test_p810_linkedin_sync_calls_update_full_profile_without_500(
    client: AsyncClient,
) -> None:
    from app.modules.linkedin.models import LinkedInImport

    sub_uid = uuid.uuid4()
    user = User(
        id=uuid.uuid4(),
        supabase_uid=sub_uid,
        email="lisync@careeros.ai",
        full_name="Hung",
        user_class="it_manager",
        is_active=True,
    )
    prem_sub = _make_subscription(user.id, "monthly_premium")
    import_id = uuid.uuid4()
    import_row = LinkedInImport(
        id=import_id,
        user_id=user.id,
        source_type="pasted_text",
        linkedin_url="https://linkedin.com/in/tranmanhhung",
        raw_char_count=200,
        normalized_data={
            "headline": "IT Infrastructure Manager",
            "location": "Ho Chi Minh City, Vietnam",
            "summary": "Hands-on IT/OT leader.",
            "skills": ["Microsoft 365", "ITIL 4"],
            "experiences": [],
            "educations": [],
            "certifications": [],
        },
        diff_summary={
            "new_skills": ["ITIL 4"],
            "existing_skills_matched": 1,
            "new_experiences_count": 0,
            "new_educations_count": 0,
            "new_certifications_count": 0,
            "will_update_headline": True,
            "will_update_bio": True,
            "will_update_location": False,
        },
        status="pending_sync",
        created_at=datetime.now(UTC),
    )

    db = MagicMock()
    # Auth user -> require_entitlement subscription -> LinkedInImport row
    db.scalar = AsyncMock(side_effect=[user, prem_sub, import_row])
    db.commit = AsyncMock()
    app.dependency_overrides[get_db] = lambda: db

    update_mock = AsyncMock(return_value=_sample_profile())
    with (
        patch(
            "app.modules.linkedin.service.ProfileService.get_full_profile",
            new=AsyncMock(return_value=_sample_profile()),
        ),
        patch(
            "app.modules.linkedin.service.ProfileService.update_full_profile",
            new=update_mock,
        ),
    ):
        resp = await client.post(
            f"/api/v1/linkedin/sync/{import_id}",
            headers={"Authorization": f"Bearer {_make_jwt(str(sub_uid))}"},
            json={
                "sync_profile_fields": True,
                "sync_experiences": True,
                "sync_educations": True,
                "sync_skills": True,
                "sync_certifications": True,
            },
        )
    assert resp.status_code == 200
    assert resp.json()["data"]["status"] == "synced"
    update_mock.assert_awaited_once()
    merged_req = update_mock.await_args.args[2]
    assert [s.name for s in merged_req.skills] == ["Microsoft 365", "ITIL 4"]
