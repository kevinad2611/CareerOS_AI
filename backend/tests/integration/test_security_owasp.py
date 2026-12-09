import uuid
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, MagicMock

import jwt
import pytest
from httpx import AsyncClient

from app.core.config import get_settings
from app.core.database import get_db
from app.main import app
from app.modules.auth.models import User
from app.modules.subscription.gateways.vnpay import sign_vnpay_params
from app.modules.subscription.models import Payment


def _jwt_with_exp(subject: str, delta: timedelta, secret: str | None = None) -> str:
    settings = get_settings()
    return jwt.encode(
        {
            "sub": subject,
            "email": "sec@careeros.ai",
            "exp": datetime.now(UTC) + delta,
        },
        secret or settings.supabase_jwt_secret,
        algorithm=settings.jwt_algorithm,
    )


@pytest.fixture(autouse=True)
def reset_overrides():
    yield
    app.dependency_overrides.clear()


async def test_owasp_a01_and_a07_jwt_expiry_and_tampering_rejected(client: AsyncClient) -> None:
    expired_token = _jwt_with_exp(str(uuid.uuid4()), timedelta(minutes=-5))
    exp_resp = await client.get(
        "/api/v1/users/profile",
        headers={"Authorization": f"Bearer {expired_token}"},
    )
    assert exp_resp.status_code == 401
    assert exp_resp.json()["error"]["code"] == "TOKEN_EXPIRED"

    tampered_token = _jwt_with_exp(
        str(uuid.uuid4()),
        timedelta(hours=1),
        secret="attacker-forged-secret-key-not-valid",
    )
    tamp_resp = await client.get(
        "/api/v1/users/profile",
        headers={"Authorization": f"Bearer {tampered_token}"},
    )
    assert tamp_resp.status_code == 401
    assert tamp_resp.json()["error"]["code"] == "INVALID_TOKEN"


async def test_owasp_a01_idor_blocks_access_to_other_users_resume_and_roadmap(
    client: AsyncClient,
) -> None:
    user_a_sub = uuid.uuid4()
    user_a = User(
        id=uuid.uuid4(),
        supabase_uid=user_a_sub,
        email="user_a@careeros.ai",
        full_name="User A",
        user_class="engineer",
        is_active=True,
    )

    # DB returns User A, then None when querying resource scoped by user_a.id
    db = MagicMock()
    db.scalar = AsyncMock(side_effect=[user_a, None, user_a, None])
    app.dependency_overrides[get_db] = lambda: db

    token = _jwt_with_exp(str(user_a_sub), timedelta(hours=1))
    other_resume_id = uuid.uuid4()
    resume_resp = await client.get(
        f"/api/v1/resume/{other_resume_id}",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resume_resp.status_code == 404
    assert resume_resp.json()["error"]["code"] == "RESUME_NOT_FOUND"

    other_roadmap_id = uuid.uuid4()
    roadmap_resp = await client.patch(
        f"/api/v1/career/roadmap/{other_roadmap_id}/milestones",
        headers={"Authorization": f"Bearer {token}"},
        json={"index": 0, "completed": True},
    )
    assert roadmap_resp.status_code == 404
    assert roadmap_resp.json()["error"]["code"] == "ROADMAP_NOT_FOUND"


async def test_owasp_a05_security_headers_and_cors_whitelist(client: AsyncClient) -> None:
    resp = await client.get(
        "/api/v1/health",
        headers={"Origin": "https://evil-attacker.example"},
    )
    assert resp.status_code == 200
    assert resp.headers["x-content-type-options"] == "nosniff"
    assert resp.headers["x-frame-options"] == "DENY"
    assert resp.headers["referrer-policy"] == "strict-origin-when-cross-origin"
    assert "access-control-allow-origin" not in resp.headers


async def test_owasp_a08_payment_webhook_rejects_amount_tampering(client: AsyncClient) -> None:
    settings = get_settings()
    secret = settings.vnpay_hash_secret or "dev_vnpay_secret"
    payment = Payment(
        id=uuid.uuid4(),
        user_id=uuid.uuid4(),
        subscription_id=uuid.uuid4(),
        gateway="vnpay",
        idempotency_key="vnpay_tamper_01",
        amount=99000,
        currency="VND",
        status="pending",
        retry_count=0,
        raw_payload={},
    )
    db = MagicMock()
    db.scalar = AsyncMock(return_value=payment)
    app.dependency_overrides[get_db] = lambda: db

    # Valid signature, but tampered amount (1,000 VND instead of 99,000 VND)
    params = {
        "vnp_TxnRef": "vnpay_tamper_01",
        "vnp_TransactionNo": "TX_TAMPER",
        "vnp_Amount": str(1000 * 100),
        "vnp_ResponseCode": "00",
    }
    params["vnp_SecureHash"] = sign_vnpay_params(params, secret)

    resp = await client.post("/api/v1/subscription/webhook/vnpay", json=params)
    assert resp.status_code == 400
    assert resp.json()["error"]["code"] == "AMOUNT_MISMATCH"


def test_mvp_scope_guardrail_no_out_of_scope_endpoints() -> None:
    paths = [getattr(route, "path", "") for route in app.routes]
    forbidden_segments = ("/jobs", "/job-marketplace", "/recruiter", "/freelancer")
    for path in paths:
        for forbidden in forbidden_segments:
            assert forbidden not in path.lower(), f"Out-of-scope route detected: {path}"
