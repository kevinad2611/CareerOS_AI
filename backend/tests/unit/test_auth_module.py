import uuid
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, MagicMock

import jwt
import pytest
from httpx import AsyncClient

from app.core.config import get_settings
from app.core.database import get_db
from app.core.exceptions import AppException
from app.main import app
from app.modules.auth.models import User
from app.modules.auth.router import REFRESH_COOKIE_NAME, auth_rate_limit, get_auth_service
from app.modules.auth.service import AuthService
from app.modules.auth.supabase_client import SupabaseSessionResult, SupabaseSignupResult


def _make_jwt(subject: str, email: str = "dev@careeros.ai") -> str:
    settings = get_settings()
    payload = {
        "sub": subject,
        "email": email,
        "exp": datetime.now(UTC) + timedelta(hours=1),
    }
    return jwt.encode(payload, settings.supabase_jwt_secret, algorithm=settings.jwt_algorithm)


def _mock_db(scalar_values: list[object]) -> MagicMock:
    db = MagicMock()
    db.scalar = AsyncMock(side_effect=scalar_values)
    db.add = MagicMock()
    db.flush = AsyncMock()
    db.commit = AsyncMock()
    return db


@pytest.fixture(autouse=True)
def reset_overrides():
    async def noop_rate_limit() -> None:
        return None

    app.dependency_overrides[auth_rate_limit] = noop_rate_limit
    yield
    app.dependency_overrides.clear()


async def test_fr001_register_creates_user_profile_and_free_subscription(
    client: AsyncClient,
) -> None:
    supabase_uid = str(uuid.uuid4())
    mock_supabase = MagicMock()
    mock_supabase.signup = AsyncMock(
        return_value=SupabaseSignupResult(
            supabase_uid=supabase_uid,
            email="engineer@careeros.ai",
            email_verified=False,
        )
    )
    # 1: check existing user -> None
    # 2: ProfileService check existing -> None
    # 3: SubscriptionService check existing -> None
    mock_db = _mock_db([None, None, None])

    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_auth_service] = lambda: AuthService(supabase_client=mock_supabase)

    resp = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "Engineer@CareerOS.ai",
            "password": "StrongPassword1",
            "full_name": "Nguyen Van A",
            "user_class": "engineer",
        },
    )

    assert resp.status_code == 201
    data = resp.json()["data"]
    assert data["email"] == "engineer@careeros.ai"
    assert data["email_verified"] is False
    assert mock_db.add.call_count == 4  # User + UserProfile + Subscription + AuditLog
    mock_db.commit.assert_awaited_once()


async def test_fr001_register_with_3_level_taxonomy_derives_user_class(
    client: AsyncClient,
) -> None:
    supabase_uid = str(uuid.uuid4())
    mock_supabase = MagicMock()
    mock_supabase.signup = AsyncMock(
        return_value=SupabaseSignupResult(
            supabase_uid=supabase_uid,
            email="marketer@careeros.ai",
            email_verified=False,
        )
    )
    mock_db = _mock_db([None, None, None])
    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_auth_service] = lambda: AuthService(supabase_client=mock_supabase)

    resp = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "marketer@careeros.ai",
            "password": "StrongPassword1",
            "full_name": "Nguyen Minh Anh",
            "industry_group_code": "business-marketing-supply-chain",
            "industry_sector_code": "marketing-digital-media",
            "specialization_code": "digital-marketing",
        },
    )
    assert resp.status_code == 201
    data = resp.json()["data"]
    assert data["industry_group_code"] == "business-marketing-supply-chain"
    assert data["industry_sector_code"] == "marketing-digital-media"
    assert data["specialization_code"] == "digital-marketing"
    mock_supabase.signup.assert_awaited_once()
    call_kwargs = mock_supabase.signup.call_args.kwargs
    assert call_kwargs["user_class"] == "it_manager"
    assert call_kwargs["specialization_code"] == "digital-marketing"

    # Mismatched hierarchy rejected with 422
    bad_resp = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "bad@careeros.ai",
            "password": "StrongPassword1",
            "full_name": "Mismatch User",
            "industry_group_code": "tech-data",
            "industry_sector_code": "marketing-digital-media",
        },
    )
    assert bad_resp.status_code == 422


async def test_fr001_register_rejects_duplicate_email_409(client: AsyncClient) -> None:
    existing = User(
        id=uuid.uuid4(),
        email="dup@careeros.ai",
        full_name="Existing User",
        user_class="it_support",
    )
    mock_db = _mock_db([existing])
    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_auth_service] = lambda: AuthService(supabase_client=MagicMock())

    resp = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "dup@careeros.ai",
            "password": "StrongPassword1",
            "full_name": "Nguyen Van B",
            "user_class": "it_support",
        },
    )

    assert resp.status_code == 409
    assert resp.json()["error"]["code"] == "EMAIL_ALREADY_EXISTS"


async def test_fr001_register_rejects_weak_password_422(client: AsyncClient) -> None:
    resp = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "weak@careeros.ai",
            "password": "alllowercase",
            "full_name": "Weak Pass",
            "user_class": "data_analyst",
        },
    )
    assert resp.status_code == 422
    assert resp.json()["error"]["code"] == "VALIDATION_ERROR"


async def test_fr003_login_success_sets_httponly_cookie(client: AsyncClient) -> None:
    user_id = uuid.uuid4()
    supabase_uid = uuid.uuid4()
    db_user = User(
        id=user_id,
        supabase_uid=supabase_uid,
        email="dev@careeros.ai",
        full_name="Dev Engineer",
        user_class="engineer",
        email_verified=True,
        is_active=True,
    )
    mock_supabase = MagicMock()
    mock_supabase.login = AsyncMock(
        return_value=SupabaseSessionResult(
            supabase_uid=str(supabase_uid),
            email="dev@careeros.ai",
            access_token="access-jwt-123",
            refresh_token="refresh-tok-456",
            expires_in=3600,
            email_verified=True,
        )
    )
    # 1: User lookup -> db_user; 2: Subscription lookup -> None (defaults to free)
    mock_db = _mock_db([db_user, None])
    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_auth_service] = lambda: AuthService(supabase_client=mock_supabase)

    resp = await client.post(
        "/api/v1/auth/login",
        json={"email": "dev@careeros.ai", "password": "StrongPassword1"},
    )

    assert resp.status_code == 200
    body = resp.json()["data"]
    assert body["access_token"] == "access-jwt-123"
    assert body["user"]["plan"] == "free"
    assert REFRESH_COOKIE_NAME in resp.cookies


async def test_fr003_login_invalid_credentials_returns_401(client: AsyncClient) -> None:
    mock_supabase = MagicMock()
    mock_supabase.login = AsyncMock(
        side_effect=AppException(
            code="INVALID_CREDENTIALS",
            message="Invalid email or password.",
            status_code=401,
        )
    )
    app.dependency_overrides[get_db] = lambda: _mock_db([])
    app.dependency_overrides[get_auth_service] = lambda: AuthService(supabase_client=mock_supabase)

    resp = await client.post(
        "/api/v1/auth/login",
        json={"email": "wrong@careeros.ai", "password": "WrongPassword1"},
    )

    assert resp.status_code == 401
    assert resp.json()["error"]["code"] == "INVALID_CREDENTIALS"


async def test_fr004_refresh_and_logout_flow(client: AsyncClient) -> None:
    supabase_uid = str(uuid.uuid4())
    mock_supabase = MagicMock()
    mock_supabase.refresh = AsyncMock(
        return_value=SupabaseSessionResult(
            supabase_uid=supabase_uid,
            email="dev@careeros.ai",
            access_token="new-access-jwt",
            refresh_token="new-refresh-tok",
            expires_in=3600,
            email_verified=True,
        )
    )
    mock_supabase.logout = AsyncMock(return_value=None)
    mock_db = _mock_db([None])

    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_auth_service] = lambda: AuthService(supabase_client=mock_supabase)

    refresh_resp = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": "old-refresh-tok"},
    )
    assert refresh_resp.status_code == 200
    assert refresh_resp.json()["data"]["access_token"] == "new-access-jwt"

    token = _make_jwt(supabase_uid)
    logout_resp = await client.post(
        "/api/v1/auth/logout",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert logout_resp.status_code == 200
    assert logout_resp.json()["data"]["logged_out"] is True
    mock_supabase.logout.assert_awaited_once()


async def test_fr002_and_fr005_verify_and_password_recovery(client: AsyncClient) -> None:
    db_user = User(
        id=uuid.uuid4(),
        email="user@careeros.ai",
        full_name="Test User",
        user_class="ot_engineer",
        email_verified=False,
    )
    mock_supabase = MagicMock()
    mock_supabase.verify_email = AsyncMock(return_value=None)
    mock_supabase.send_password_recovery = AsyncMock(return_value=None)
    mock_supabase.reset_password = AsyncMock(return_value=None)

    mock_db = _mock_db([db_user, db_user])
    app.dependency_overrides[get_db] = lambda: mock_db
    app.dependency_overrides[get_auth_service] = lambda: AuthService(supabase_client=mock_supabase)

    verify_resp = await client.post(
        "/api/v1/auth/verify-email",
        json={"email": "user@careeros.ai", "token": "123456", "action": "verify"},
    )
    assert verify_resp.status_code == 200
    assert verify_resp.json()["data"]["email_verified"] is True
    assert db_user.email_verified is True

    forgot_resp = await client.post(
        "/api/v1/auth/forgot-password",
        json={"email": "user@careeros.ai"},
    )
    assert forgot_resp.status_code == 200

    reset_resp = await client.post(
        "/api/v1/auth/reset-password",
        json={"access_token": "recovery-token", "new_password": "NewStrongPassword2"},
    )
    assert reset_resp.status_code == 200
    assert reset_resp.json()["data"]["password_reset"] is True
