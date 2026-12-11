from collections.abc import AsyncGenerator

import pytest
from httpx import ASGITransport, AsyncClient

from app.core.config import get_settings
from app.main import app


@pytest.fixture(autouse=True)
def enforce_quota_in_tests(monkeypatch: pytest.MonkeyPatch) -> None:
    """Keep quota enforcement enabled during automated tests regardless of local .env."""
    monkeypatch.setattr(get_settings(), "ai_quota_enforced", True)


@pytest.fixture
async def client() -> AsyncGenerator[AsyncClient, None]:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as ac:
        yield ac
