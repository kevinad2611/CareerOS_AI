#!/usr/bin/env bash
# Daily PostgreSQL 16 backup -> AES-256 encryption -> Cloudflare R2 (7-day retention)
set -euo pipefail

TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP_DIR="${BACKUP_DIR:-/tmp/careeros-backups}"
DUMP_FILE="${BACKUP_DIR}/careeros_${TIMESTAMP}.dump"
ENC_FILE="${DUMP_FILE}.enc"

: "${POSTGRES_HOST:?POSTGRES_HOST is required}"
: "${POSTGRES_DB:?POSTGRES_DB is required}"
: "${POSTGRES_USER:?POSTGRES_USER is required}"
: "${POSTGRES_PASSWORD:?POSTGRES_PASSWORD is required}"
: "${BACKUP_ENCRYPTION_KEY:?BACKUP_ENCRYPTION_KEY is required}"
: "${R2_BACKUP_BUCKET_NAME:?R2_BACKUP_BUCKET_NAME is required}"
: "${R2_ENDPOINT_URL:?R2_ENDPOINT_URL is required}"

mkdir -p "${BACKUP_DIR}"
export PGPASSWORD="${POSTGRES_PASSWORD}"

pg_dump \
  --host="${POSTGRES_HOST}" \
  --port="${POSTGRES_PORT:-5432}" \
  --username="${POSTGRES_USER}" \
  --dbname="${POSTGRES_DB}" \
  --format=custom \
  --no-owner \
  --file="${DUMP_FILE}"

openssl enc -aes-256-cbc -pbkdf2 -salt \
  -in "${DUMP_FILE}" \
  -out "${ENC_FILE}" \
  -pass env:BACKUP_ENCRYPTION_KEY

aws s3 cp "${ENC_FILE}" "s3://${R2_BACKUP_BUCKET_NAME}/postgres/careeros_${TIMESTAMP}.dump.enc" \
  --endpoint-url "${R2_ENDPOINT_URL}"

rm -f "${DUMP_FILE}" "${ENC_FILE}"

# Retain 7 days of daily backups
CUTOFF_DATE="$(date -u -d '7 days ago' +%Y%m%d)"
aws s3 ls "s3://${R2_BACKUP_BUCKET_NAME}/postgres/" --endpoint-url "${R2_ENDPOINT_URL}" | awk '{print $4}' | while read -r key; do
  file_date="$(echo "${key}" | sed -n 's/careeros_\([0-9]\{8\}\)T.*/\1/p')"
  if [[ -n "${file_date}" && "${file_date}" < "${CUTOFF_DATE}" ]]; then
    aws s3 rm "s3://${R2_BACKUP_BUCKET_NAME}/postgres/${key}" --endpoint-url "${R2_ENDPOINT_URL}"
  fi
done

echo "[OK] Backup completed and uploaded: careeros_${TIMESTAMP}.dump.enc"
