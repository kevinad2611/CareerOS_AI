import ast
import json
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parents[3]


def test_all_production_and_ci_yaml_files_are_valid() -> None:
    yaml_files = [
        REPO_ROOT / "infra/docker-compose.dev.yml",
        REPO_ROOT / "infra/docker-compose.prod.yml",
        REPO_ROOT / "infra/prometheus/prometheus.yml",
        REPO_ROOT / "infra/prometheus/alerts.yml",
        REPO_ROOT / "infra/grafana/provisioning/datasources/prometheus.yml",
        REPO_ROOT / "infra/grafana/provisioning/dashboards/dashboards.yml",
        REPO_ROOT / ".github/workflows/ci.yml",
        REPO_ROOT / ".github/workflows/deploy.yml",
    ]
    for path in yaml_files:
        assert path.exists(), f"Missing infra/CI file: {path}"
        parsed = yaml.safe_load(path.read_text(encoding="utf-8"))
        assert isinstance(parsed, dict)


def test_grafana_dashboard_json_and_locust_syntax_are_valid() -> None:
    dashboard_path = REPO_ROOT / "infra/grafana/dashboards/careeros-overview.json"
    dashboard = json.loads(dashboard_path.read_text(encoding="utf-8"))
    assert dashboard["uid"] == "careeros-sla-overview"
    assert len(dashboard["panels"]) >= 3

    locust_path = REPO_ROOT / "backend/tests/load/locustfile.py"
    ast.parse(locust_path.read_text(encoding="utf-8"))


def test_backup_restore_rollback_scripts_and_nginx_exist() -> None:
    required_files = [
        REPO_ROOT / "infra/nginx/careeros.conf",
        REPO_ROOT / "infra/scripts/backup_db.sh",
        REPO_ROOT / "infra/scripts/restore_db.sh",
        REPO_ROOT / "infra/scripts/rollback_release.sh",
        REPO_ROOT / "docs/UAT_AND_DR_RUNBOOK.md",
    ]
    for path in required_files:
        assert path.exists(), f"Missing operational artifact: {path}"
        assert path.stat().st_size > 100
