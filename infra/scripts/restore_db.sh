#!/usr/bin/env bash
# Disaster Recovery restore script (Target: RTO <= 4h, RPO <= 24h)
set -euo pipefail

BACKUP_KEY="${1:?Usage: restore_db.sh <r2_backup_object_key>}"
WORK_DIR="${WORK_DIR:-/tmp/careeros-restore}"
ENC_FILE="${WORK_DIR}/restore.dump.enc"
DUMP_FILE="${WORK_DIR}/restore.dump"

: "${POSTGRES_HOST:?POSTGRES_HOST is required}"
: "${POSTGRES_DB:?POSTGRES_DB is required}"
: "${POSTGRES_USER:?POSTGRES_USER is required}"
: "${POSTGRES_PASSWORD:?POSTGRES_PASSWORD is required}"
: "${BACKUP_ENCRYPTION_KEY:?BACKUP_ENCRYPTION_KEY is required}"
: "${R2_BACKUP_BUCKET_NAME:?R2_BACKUP_BUCKET_NAME is required}"
: "${R2_ENDPOINT_URL:?R2_ENDPOINT_URL is required}"

mkdir -p "${WORK_DIR}"
export PGPASSWORD="${POSTGRES_PASSWORD}"

aws s3 cp "s3://${R2_BACKUP_BUCKET_NAME}/${BACKUP_KEY}" "${ENC_FILE}" \
  --endpoint-url "${R2_ENDPOINT_URL}"

openssl enc -d -aes-256-cbc -pbkdf2 \
  -in "${ENC_FILE}" \
  -out "${DUMP_FILE}" \
  -pass env:BACKUP_ENCRYPTION_KEY

pg_restore \
  --host="${POSTGRES_HOST}" \
  --port="${POSTGRES_PORT:-5432}" \
  --username="${POSTGRES_USER}" \
  --dbname="${POSTGRES_DB}" \
  --clean \
  --if-exists \
  --no-owner \
  "${DUMP_FILE}"

rm -f "${ENC_FILE}" "${DUMP_FILE}"
echo "[OK] Database restored successfully from ${BACKUP_KEY}"
