"""CareerOS AI Load Test Suite (STS v1.0: 100-500 Concurrent Users).

Run against UAT/Staging:
    locust -f backend/tests/load/locustfile.py \
      --host https://uat.careeros.ai \
      --users 300 --spawn-rate 20 --run-time 5m --headless

SLA Targets (STS v1.0):
    - CRUD / Non-AI API p95 < 2000 ms
    - AI Endpoints p95 < 10000 ms
    - Overall Error Rate < 1.0%
"""

import os

from locust import HttpUser, between, events, task

CRUD_P95_BUDGET_MS = 2000
AI_P95_BUDGET_MS = 10000
MAX_ERROR_RATE_PCT = 1.0


class CareerOSUser(HttpUser):
    wait_time = between(1.0, 3.0)

    def on_start(self) -> None:
        self.access_token = os.getenv("LOADTEST_BEARER_TOKEN", "")
        self.public_slug = os.getenv("LOADTEST_PUBLIC_SLUG", "demo-engineer")
        self.resume_id = os.getenv("LOADTEST_RESUME_ID", "")

    def _auth_headers(self) -> dict[str, str]:
        if not self.access_token:
            return {}
        return {"Authorization": f"Bearer {self.access_token}"}

    @task(5)
    def check_health(self) -> None:
        self.client.get("/api/v1/health", name="GET /api/v1/health")

    @task(4)
    def view_public_portfolio(self) -> None:
        with self.client.get(
            f"/api/v1/portfolio/public/{self.public_slug}",
            name="GET /api/v1/portfolio/public/{slug}",
            catch_response=True,
        ) as resp:
            if resp.status_code in (200, 404):
                resp.success()

    @task(3)
    def read_profile(self) -> None:
        if not self.access_token:
            return
        self.client.get(
            "/api/v1/users/profile",
            headers=self._auth_headers(),
            name="GET /api/v1/users/profile",
        )

    @task(3)
    def read_subscription_status(self) -> None:
        if not self.access_token:
            return
        self.client.get(
            "/api/v1/subscription/status",
            headers=self._auth_headers(),
            name="GET /api/v1/subscription/status",
        )

    @task(1)
    def read_career_roadmap(self) -> None:
        if not self.access_token:
            return
        self.client.get(
            "/api/v1/career/roadmap",
            headers=self._auth_headers(),
            name="GET /api/v1/career/roadmap",
        )


@events.quitting.add_listener
def enforce_sts_sla(environment: object, **_kwargs: object) -> None:
    stats = getattr(environment, "stats", None)
    if stats is None or stats.total.num_requests == 0:
        return

    error_rate_pct = (stats.total.num_failures / stats.total.num_requests) * 100.0
    if error_rate_pct >= MAX_ERROR_RATE_PCT:
        environment.process_exit_code = 1  # type: ignore[attr-defined]
        return

    for entry in stats.entries.values():
        p95 = entry.get_response_time_percentile(0.95)
        is_ai_route = any(
            marker in entry.name for marker in ("/analyze", "/roadmap", "/skill-gap", "/generate")
        )
        budget = AI_P95_BUDGET_MS if is_ai_route else CRUD_P95_BUDGET_MS
        if p95 > budget:
            environment.process_exit_code = 1  # type: ignore[attr-defined]
            return
