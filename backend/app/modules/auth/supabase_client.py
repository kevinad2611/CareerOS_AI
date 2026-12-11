from dataclasses import dataclass
from typing import Any

import httpx
from fastapi import status

from app.core.config import get_settings
from app.core.exceptions import AppException


@dataclass(frozen=True)
class SupabaseSignupResult:
    supabase_uid: str
    email: str
    email_verified: bool


@dataclass(frozen=True)
class SupabaseSessionResult:
    supabase_uid: str
    email: str
    access_token: str
    refresh_token: str
    expires_in: int
    email_verified: bool


class SupabaseAuthClient:
    """Async REST client for Supabase GoTrue Authentication API."""

    def __init__(self, timeout_seconds: float = 8.0) -> None:
        self._settings = get_settings()
        self._timeout = timeout_seconds

    def _ensure_configured(self) -> tuple[str, dict[str, str]]:
        if not self._settings.supabase_url or not self._settings.supabase_anon_key:
            raise AppException(
                code="AUTH_PROVIDER_NOT_CONFIGURED",
                message="Supabase Auth is not configured on the server.",
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        base_url = f"{self._settings.supabase_url.rstrip('/')}/auth/v1"
        headers = {
            "apikey": self._settings.supabase_anon_key,
            "Content-Type": "application/json",
        }
        return base_url, headers

    async def signup(
        self,
        *,
        email: str,
        password: str,
        full_name: str,
        user_class: str,
        industry_group_code: str | None = None,
        industry_sector_code: str | None = None,
        specialization_code: str | None = None,
    ) -> SupabaseSignupResult:
        base_url, headers = self._ensure_configured()
        user_metadata: dict[str, str] = {
            "full_name": full_name,
            "user_class": user_class,
        }
        if industry_group_code:
            user_metadata["industry_group_code"] = industry_group_code
        if industry_sector_code:
            user_metadata["industry_sector_code"] = industry_sector_code
        if specialization_code:
            user_metadata["specialization_code"] = specialization_code
        payload = {
            "email": email,
            "password": password,
            "data": user_metadata,
        }
        async with httpx.AsyncClient(timeout=self._timeout) as client:
            resp = await client.post(f"{base_url}/signup", headers=headers, json=payload)

        data = self._parse_json(resp)
        if resp.status_code in (400, 422):
            msg = str(data.get("msg") or data.get("error_description") or "Registration failed.")
            if "already registered" in msg.lower():
                raise AppException(
                    code="EMAIL_ALREADY_EXISTS",
                    message="An account with this email already exists.",
                    status_code=status.HTTP_409_CONFLICT,
                )
            raise AppException(
                code="AUTH_SIGNUP_FAILED",
                message=msg,
                status_code=status.HTTP_400_BAD_REQUEST,
            )
        if resp.status_code >= 500:
            raise AppException(
                code="AUTH_PROVIDER_ERROR",
                message="Authentication provider temporarily unavailable.",
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        user_obj = data.get("user") if isinstance(data.get("user"), dict) else data
        supabase_uid = str(user_obj.get("id", ""))
        if not supabase_uid:
            raise AppException(
                code="AUTH_SIGNUP_FAILED",
                message="Authentication provider did not return a user identifier.",
                status_code=status.HTTP_502_BAD_GATEWAY,
            )
        email_verified = bool(user_obj.get("email_confirmed_at"))
        return SupabaseSignupResult(
            supabase_uid=supabase_uid,
            email=email,
            email_verified=email_verified,
        )

    async def login(self, *, email: str, password: str) -> SupabaseSessionResult:
        base_url, headers = self._ensure_configured()
        async with httpx.AsyncClient(timeout=self._timeout) as client:
            resp = await client.post(
                f"{base_url}/token",
                params={"grant_type": "password"},
                headers=headers,
                json={"email": email, "password": password},
            )

        data = self._parse_json(resp)
        if resp.status_code in (400, 401):
            err_msg = str(data.get("error_description") or data.get("msg") or "").lower()
            if "email not confirmed" in err_msg:
                raise AppException(
                    code="EMAIL_NOT_VERIFIED",
                    message="Please verify your email address before signing in.",
                    status_code=status.HTTP_403_FORBIDDEN,
                )
            raise AppException(
                code="INVALID_CREDENTIALS",
                message="Invalid email or password.",
                status_code=status.HTTP_401_UNAUTHORIZED,
            )
        if resp.status_code >= 500:
            raise AppException(
                code="AUTH_PROVIDER_ERROR",
                message="Authentication provider temporarily unavailable.",
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        user_obj = data.get("user") if isinstance(data.get("user"), dict) else {}
        return SupabaseSessionResult(
            supabase_uid=str(user_obj.get("id", "")),
            email=str(user_obj.get("email") or email),
            access_token=str(data["access_token"]),
            refresh_token=str(data["refresh_token"]),
            expires_in=int(data.get("expires_in", 3600)),
            email_verified=bool(user_obj.get("email_confirmed_at", True)),
        )

    async def refresh(self, *, refresh_token: str) -> SupabaseSessionResult:
        base_url, headers = self._ensure_configured()
        async with httpx.AsyncClient(timeout=self._timeout) as client:
            resp = await client.post(
                f"{base_url}/token",
                params={"grant_type": "refresh_token"},
                headers=headers,
                json={"refresh_token": refresh_token},
            )

        data = self._parse_json(resp)
        if resp.status_code in (400, 401):
            raise AppException(
                code="INVALID_REFRESH_TOKEN",
                message="Session has expired. Please sign in again.",
                status_code=status.HTTP_401_UNAUTHORIZED,
            )
        user_obj = data.get("user") if isinstance(data.get("user"), dict) else {}
        return SupabaseSessionResult(
            supabase_uid=str(user_obj.get("id", "")),
            email=str(user_obj.get("email", "")),
            access_token=str(data["access_token"]),
            refresh_token=str(data["refresh_token"]),
            expires_in=int(data.get("expires_in", 3600)),
            email_verified=bool(user_obj.get("email_confirmed_at", True)),
        )

    async def logout(self, *, access_token: str) -> None:
        base_url, headers = self._ensure_configured()
        auth_headers = {**headers, "Authorization": f"Bearer {access_token}"}
        async with httpx.AsyncClient(timeout=self._timeout) as client:
            resp = await client.post(f"{base_url}/logout", headers=auth_headers)
        if resp.status_code >= 500:
            raise AppException(
                code="AUTH_PROVIDER_ERROR",
                message="Failed to revoke session with authentication provider.",
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

    async def verify_email(self, *, email: str, token: str) -> None:
        base_url, headers = self._ensure_configured()
        async with httpx.AsyncClient(timeout=self._timeout) as client:
            resp = await client.post(
                f"{base_url}/verify",
                headers=headers,
                json={"type": "signup", "email": email, "token": token},
            )
        if resp.status_code in (400, 401, 403, 422):
            raise AppException(
                code="INVALID_VERIFICATION_TOKEN",
                message="Verification link or code is invalid or expired.",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

    async def resend_verification(self, *, email: str) -> None:
        base_url, headers = self._ensure_configured()
        async with httpx.AsyncClient(timeout=self._timeout) as client:
            resp = await client.post(
                f"{base_url}/resend",
                headers=headers,
                json={"type": "signup", "email": email},
            )
        if resp.status_code >= 500:
            raise AppException(
                code="AUTH_PROVIDER_ERROR",
                message="Unable to resend verification email right now.",
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

    async def send_password_recovery(self, *, email: str, redirect_to: str) -> None:
        base_url, headers = self._ensure_configured()
        async with httpx.AsyncClient(timeout=self._timeout) as client:
            await client.post(
                f"{base_url}/recover",
                headers=headers,
                json={"email": email, "redirect_to": redirect_to},
            )

    async def reset_password(self, *, access_token: str, new_password: str) -> None:
        base_url, headers = self._ensure_configured()
        auth_headers = {**headers, "Authorization": f"Bearer {access_token}"}
        async with httpx.AsyncClient(timeout=self._timeout) as client:
            resp = await client.put(
                f"{base_url}/user",
                headers=auth_headers,
                json={"password": new_password},
            )
        if resp.status_code in (400, 401, 403, 422):
            raise AppException(
                code="INVALID_RESET_TOKEN",
                message="Password reset link is invalid or has expired.",
                status_code=status.HTTP_401_UNAUTHORIZED,
            )

    @staticmethod
    def _parse_json(response: httpx.Response) -> dict[str, Any]:
        try:
            parsed = response.json()
            return parsed if isinstance(parsed, dict) else {}
        except ValueError:
            return {}
