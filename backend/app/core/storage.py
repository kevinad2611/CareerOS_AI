import logging
from pathlib import Path
from typing import Any

import boto3
from botocore.config import Config
from fastapi import status

from app.core.config import get_settings
from app.core.exceptions import AppException

logger = logging.getLogger(__name__)

LOCAL_STORAGE_DIR = Path(__file__).resolve().parents[2] / ".local_storage"


class R2StorageClient:
    """Cloudflare R2 (S3-compatible) client with safe local-disk fallback in development."""

    def __init__(self) -> None:
        self._settings = get_settings()
        self._client: Any | None = None

    @property
    def is_r2_configured(self) -> bool:
        has_endpoint = bool(self._settings.r2_endpoint_url or self._settings.r2_account_id)
        has_creds = bool(self._settings.r2_access_key_id and self._settings.r2_secret_access_key)
        return has_endpoint and has_creds

    def _get_client(self) -> Any:
        if not self.is_r2_configured:
            raise AppException(
                code="STORAGE_NOT_CONFIGURED",
                message="Cloudflare R2 storage credentials are not configured.",
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        if self._client is None:
            endpoint = (
                self._settings.r2_endpoint_url
                or f"https://{self._settings.r2_account_id}.r2.cloudflarestorage.com"
            )
            self._client = boto3.client(
                "s3",
                endpoint_url=endpoint,
                aws_access_key_id=self._settings.r2_access_key_id,
                aws_secret_access_key=self._settings.r2_secret_access_key,
                region_name="auto",
                config=Config(signature_version="s3v4"),
            )
        return self._client

    def upload_bytes(self, object_key: str, data: bytes, content_type: str) -> str:
        clean_key = object_key.lstrip("/")
        if not self.is_r2_configured and self._settings.app_env == "development":
            dest = (LOCAL_STORAGE_DIR / clean_key).resolve()
            if not dest.is_relative_to(LOCAL_STORAGE_DIR.resolve()):
                raise AppException(
                    code="INVALID_OBJECT_KEY",
                    message="Invalid storage object key.",
                    status_code=status.HTTP_400_BAD_REQUEST,
                )
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
            logger.info("Stored asset locally (R2 not configured in dev): %s", clean_key)
            return f"http://127.0.0.1:8000{self._settings.api_v1_prefix}/local-assets/{clean_key}"

        client = self._get_client()
        client.put_object(
            Bucket=self._settings.r2_bucket_name,
            Key=clean_key,
            Body=data,
            ContentType=content_type,
        )
        base_url = self._settings.r2_public_base_url.rstrip("/")
        return f"{base_url}/{clean_key}"

    def generate_presigned_url(self, object_key: str, expires_in: int = 3600) -> str:
        clean_key = object_key.lstrip("/")
        if not self.is_r2_configured and self._settings.app_env == "development":
            return f"http://127.0.0.1:8000{self._settings.api_v1_prefix}/local-assets/{clean_key}"
        client = self._get_client()
        url: str = client.generate_presigned_url(
            "get_object",
            Params={"Bucket": self._settings.r2_bucket_name, "Key": clean_key},
            ExpiresIn=expires_in,
        )
        return url

    def download_bytes(self, object_key: str) -> bytes | None:
        clean_key = object_key.lstrip("/")
        if not self.is_r2_configured and self._settings.app_env == "development":
            dest = (LOCAL_STORAGE_DIR / clean_key).resolve()
            if dest.exists() and dest.is_relative_to(LOCAL_STORAGE_DIR.resolve()):
                return dest.read_bytes()
            return None
        try:
            client = self._get_client()
            resp = client.get_object(Bucket=self._settings.r2_bucket_name, Key=clean_key)
            body = resp.get("Body")
            return bytes(body.read()) if body is not None else None
        except Exception:
            logger.warning("Failed to download storage object: %s", clean_key)
            return None

    def delete_object(self, object_key: str) -> None:
        clean_key = object_key.lstrip("/")
        if not self.is_r2_configured and self._settings.app_env == "development":
            dest = (LOCAL_STORAGE_DIR / clean_key).resolve()
            if dest.exists() and dest.is_relative_to(LOCAL_STORAGE_DIR.resolve()):
                dest.unlink()
            return
        client = self._get_client()
        client.delete_object(Bucket=self._settings.r2_bucket_name, Key=clean_key)
