#!/usr/bin/env bash
# CareerOS AI — Release Rollback Script (Docker Image SHA + optional Alembic downgrade)
set -euo pipefail

TARGET_IMAGE_TAG="${1:?Usage: rollback_release.sh <previous_image_tag> [--downgrade-db]}"
DOWNGRADE_DB="${2:-}"

export IMAGE_TAG="${TARGET_IMAGE_TAG}"

if [[ "${DOWNGRADE_DB}" == "--downgrade-db" ]]; then
  echo "[INFO] Rolling back 1 Alembic migration revision..."
  docker compose -f infra/docker-compose.prod.yml run --rm backend alembic downgrade -1
fi

echo "[INFO] Restoring containers to image tag: ${IMAGE_TAG}"
docker compose -f infra/docker-compose.prod.yml pull backend frontend celery_worker
docker compose -f infra/docker-compose.prod.yml up -d --no-deps backend celery_worker frontend

sleep 5
curl -fsS http://127.0.0.1/api/v1/health > /dev/null
echo "${IMAGE_TAG}" > .current_image_tag
echo "[OK] Rollback completed successfully to ${IMAGE_TAG}"
