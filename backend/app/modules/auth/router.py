from typing import Annotated

from fastapi import APIRouter, Cookie, Depends, Request, Response, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.core.exceptions import build_success_envelope
from app.core.rate_limit import rate_limit_dependency
from app.core.security import AuthenticatedUser, bearer_scheme, get_current_user
from app.modules.auth.schemas import (
    ForgotPasswordRequest,
    LoginRequest,
    LogoutRequest,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    VerifyEmailRequest,
)
from app.modules.auth.service import AuthService

REFRESH_COOKIE_NAME = "careeros_refresh_token"

router = APIRouter(prefix="/auth", tags=["Authentication"])
auth_rate_limit = rate_limit_dependency(scope="auth", max_requests=10, window_seconds=60)


def get_auth_service() -> AuthService:
    return AuthService()


def _set_refresh_cookie(response: Response, refresh_token: str) -> None:
    settings = get_settings()
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        secure=settings.app_env != "development",
        samesite="lax",
        max_age=60 * 60 * 24 * 30,
        path="/api/v1/auth",
    )


def _clear_refresh_cookie(response: Response) -> None:
    response.delete_cookie(key=REFRESH_COOKIE_NAME, path="/api/v1/auth")


def _client_meta(request: Request) -> tuple[str | None, str | None]:
    ip_address = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")
    return ip_address, user_agent


@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(auth_rate_limit)],
)
async def register(
    payload: RegisterRequest,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[AuthService, Depends(get_auth_service)],
) -> dict[str, object]:
    ip_address, user_agent = _client_meta(request)
    result = await service.register(
        db,
        payload,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post("/login", dependencies=[Depends(auth_rate_limit)])
async def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[AuthService, Depends(get_auth_service)],
) -> dict[str, object]:
    ip_address, user_agent = _client_meta(request)
    result = await service.login(
        db,
        payload,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    _set_refresh_cookie(response, result.refresh_token)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post("/refresh")
async def refresh_token(
    request: Request,
    response: Response,
    service: Annotated[AuthService, Depends(get_auth_service)],
    payload: RefreshRequest | None = None,
    cookie_refresh_token: Annotated[
        str | None,
        Cookie(alias=REFRESH_COOKIE_NAME),
    ] = None,
) -> dict[str, object]:
    token = (payload.refresh_token if payload else None) or cookie_refresh_token
    result = await service.refresh(refresh_token=token)
    _set_refresh_cookie(response, result.refresh_token)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post("/logout")
async def logout(
    request: Request,
    response: Response,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[AuthService, Depends(get_auth_service)],
    _payload: LogoutRequest | None = None,
) -> dict[str, object]:
    ip_address, user_agent = _client_meta(request)
    access_token = credentials.credentials if credentials else ""
    result = await service.logout(
        db,
        access_token=access_token,
        supabase_uid=current_user.user_id,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    _clear_refresh_cookie(response)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post("/verify-email")
async def verify_email(
    payload: VerifyEmailRequest,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[AuthService, Depends(get_auth_service)],
) -> dict[str, object]:
    ip_address, user_agent = _client_meta(request)
    result = await service.verify_email(
        db,
        payload,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post("/forgot-password", dependencies=[Depends(auth_rate_limit)])
async def forgot_password(
    payload: ForgotPasswordRequest,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[AuthService, Depends(get_auth_service)],
) -> dict[str, object]:
    ip_address, user_agent = _client_meta(request)
    result = await service.forgot_password(
        db,
        payload,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post("/reset-password")
async def reset_password(
    payload: ResetPasswordRequest,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[AuthService, Depends(get_auth_service)],
) -> dict[str, object]:
    ip_address, user_agent = _client_meta(request)
    result = await service.reset_password(
        db,
        payload,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)
