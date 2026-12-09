import uuid
from datetime import UTC, date, datetime, timedelta
from decimal import Decimal
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import jwt
import pytest
from httpx import AsyncClient

from app.core.config import get_settings
from app.core.database import get_db
from app.main import app
from app.modules.auth.models import User
from app.modules.profile.models import Certification, Education, Experience, UserProfile


def _make_jwt(subject: str) -> str:
    settings = get_settings()
    payload = {
        "sub": subject,
        "email": "profile@careeros.ai",
        "exp": datetime.now(UTC) + timedelta(hours=1),
    }
    return jwt.encode(payload, settings.supabase_jwt_secret, algorithm=settings.jwt_algorithm)


@pytest.fixture(autouse=True)
def cleanup_overrides():
    yield
    app.dependency_overrides.clear()


async def test_profile_requires_authentication_401(client: AsyncClient) -> None:
    resp = await client.get("/api/v1/users/profile")
    assert resp.status_code == 401
    assert resp.json()["error"]["code"] == "UNAUTHORIZED"


async def test_fr006_get_full_profile_returns_all_sections(client: AsyncClient) -> None:
    user_id = uuid.uuid4()
    supabase_uid = uuid.uuid4()
    user = User(
        id=user_id,
        supabase_uid=supabase_uid,
        email="profile@careeros.ai",
        full_name="Nguyen Van A",
        user_class="engineer",
        is_active=True,
    )
    profile = UserProfile(
        id=uuid.uuid4(),
        user_id=user_id,
        title="Cloud Security Engineer",
        current_role="IT Support",
        target_role="Cloud Security Engineer",
        location="Ho Chi Minh City",
        bio="5 years in enterprise IT.",
        linkedin_url="https://linkedin.com/in/nguyenvana",
        github_url="https://github.com/nguyenvana",
        completeness_score=100,
    )
    exp = Experience(
        id=uuid.uuid4(),
        user_id=user_id,
        company="ABC Tech",
        position="IT Support",
        start_date=date(2022, 1, 1),
        end_date=None,
        is_current=True,
        description="Managed 300 endpoints.",
    )
    edu = Education(
        id=uuid.uuid4(),
        user_id=user_id,
        institution="HCMUT",
        degree="Bachelor",
        field_of_study="Computer Engineering",
        start_year=2017,
        end_year=2021,
    )
    cert = Certification(
        id=uuid.uuid4(),
        user_id=user_id,
        name="CompTIA Security+",
        issuer="CompTIA",
        issue_date=date(2024, 6, 1),
    )

    exp_res = MagicMock()
    exp_res.all.return_value = [exp]
    edu_res = MagicMock()
    edu_res.all.return_value = [edu]
    cert_res = MagicMock()
    cert_res.all.return_value = [cert]

    skill_exec_res = MagicMock()
    skill_exec_res.all.return_value = [
        SimpleNamespace(
            name="Linux",
            category="OS",
            proficiency="advanced",
            years_of_experience=Decimal("4.0"),
        )
    ]

    db = MagicMock()
    db.scalar = AsyncMock(side_effect=[user, profile])
    db.scalars = AsyncMock(side_effect=[exp_res, edu_res, cert_res])
    db.execute = AsyncMock(return_value=skill_exec_res)
    app.dependency_overrides[get_db] = lambda: db

    token = _make_jwt(str(supabase_uid))
    resp = await client.get(
        "/api/v1/users/profile",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert resp.status_code == 200
    data = resp.json()["data"]
    assert data["full_name"] == "Nguyen Van A"
    assert data["title"] == "Cloud Security Engineer"
    assert len(data["experiences"]) == 1
    assert len(data["educations"]) == 1
    assert len(data["certifications"]) == 1
    assert data["skills"][0]["name"] == "Linux"
    assert data["completeness_score"] == 100


async def test_fr007_to_fr010_put_profile_dedupes_skills_and_computes_completeness(
    client: AsyncClient,
) -> None:
    user_id = uuid.uuid4()
    supabase_uid = uuid.uuid4()
    user = User(
        id=user_id,
        supabase_uid=supabase_uid,
        email="profile@careeros.ai",
        full_name="Old Name",
        user_class="it_support",
        is_active=True,
    )
    profile = UserProfile(id=uuid.uuid4(), user_id=user_id, completeness_score=10)

    db = MagicMock()
    # 1: user, 2: profile, 3: skill 'linux' -> None, 4: skill 'aws' -> None
    db.scalar = AsyncMock(side_effect=[user, profile, None, None])
    db.execute = AsyncMock(return_value=MagicMock())
    db.add = MagicMock()
    db.flush = AsyncMock()
    db.commit = AsyncMock()
    app.dependency_overrides[get_db] = lambda: db

    token = _make_jwt(str(supabase_uid))
    resp = await client.put(
        "/api/v1/users/profile",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "full_name": "Nguyen Van A",
            "title": "Cloud Engineer",
            "user_class": "engineer",
            "current_role": "IT Support",
            "target_role": "Cloud Security Engineer",
            "location": "HCMC",
            "bio": "Hands-on Linux & AWS engineer.",
            "linkedin_url": "https://linkedin.com/in/nguyenvana",
            "github_url": "https://github.com/nguyenvana",
            "experiences": [
                {
                    "company": "ABC Corp",
                    "position": "IT Support",
                    "start_date": "2022-01-01",
                    "end_date": "2024-06-01",
                    "is_current": False,
                    "description": "Maintained Linux servers.",
                }
            ],
            "educations": [
                {
                    "institution": "HCMUT",
                    "degree": "BSc",
                    "field_of_study": "CS",
                    "start_year": 2017,
                    "end_year": 2021,
                }
            ],
            "skills": [
                {"name": "Linux", "proficiency": "advanced", "years_of_experience": 4},
                {"name": "linux ", "proficiency": "expert", "years_of_experience": 5},
                {"name": "AWS", "proficiency": "intermediate", "years_of_experience": 2},
            ],
            "certifications": [
                {
                    "name": "CompTIA Security+",
                    "issuer": "CompTIA",
                    "issue_date": "2024-05-01",
                    "credential_url": "https://verify.comptia.org/123",
                }
            ],
        },
    )

    assert resp.status_code == 200
    data = resp.json()["data"]
    assert data["completeness_score"] == 100
    assert len(data["skills"]) == 2  # Deduplicated Linux/linux
    db.commit.assert_awaited_once()


async def test_fr007_put_profile_rejects_invalid_experience_date_range_422(
    client: AsyncClient,
) -> None:
    token = _make_jwt(str(uuid.uuid4()))
    resp = await client.put(
        "/api/v1/users/profile",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "full_name": "Nguyen Van A",
            "user_class": "engineer",
            "experiences": [
                {
                    "company": "ABC",
                    "position": "Engineer",
                    "start_date": "2024-06-01",
                    "end_date": "2023-01-01",
                    "is_current": False,
                }
            ],
        },
    )
    assert resp.status_code == 422
    assert resp.json()["error"]["code"] == "VALIDATION_ERROR"
