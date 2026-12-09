from typing import Any

import boto3
from botocore.config import Config

from app.core.config import get_settings


class R2StorageClient:
    """Cloudflare R2 (S3-compatible) object storage client."""

    def __init__(self) -> None:
        self._settings = get_settings()
        self._client: Any | None = None

    def _get_client(self) -> Any:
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
        client = self._get_client()
        client.put_object(
            Bucket=self._settings.r2_bucket_name,
            Key=object_key,
            Body=data,
            ContentType=content_type,
        )
        base_url = self._settings.r2_public_base_url.rstrip("/")
        return f"{base_url}/{object_key.lstrip('/')}"

    def generate_presigned_url(self, object_key: str, expires_in: int = 3600) -> str:
        client = self._get_client()
        url: str = client.generate_presigned_url(
            "get_object",
            Params={"Bucket": self._settings.r2_bucket_name, "Key": object_key},
            ExpiresIn=expires_in,
        )
        return url

    def delete_object(self, object_key: str) -> None:
        client = self._get_client()
        client.delete_object(Bucket=self._settings.r2_bucket_name, Key=object_key)
