from httpx import AsyncClient


async def test_health_endpoint_returns_standard_envelope(client: AsyncClient) -> None:
    response = await client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"
    assert "x-request-id" in response.headers

    body = response.json()
    assert body["data"]["status"] == "ok"
    assert body["data"]["service"] == "careeros-api"
    assert body["data"]["version"] == "1.0.0"
    assert "request_id" in body["meta"]
    assert "timestamp" in body["meta"]


async def test_prometheus_metrics_endpoint_is_exposed(client: AsyncClient) -> None:
    response = await client.get("/metrics")

    assert response.status_code == 200
    assert "http_requests_total" in response.text or "process_" in response.text
