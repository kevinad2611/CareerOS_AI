import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, Request, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import build_success_envelope
from app.core.rate_limit import rate_limit_dependency
from app.core.security import AuthenticatedUser, get_current_user
from app.modules.auth.service import AuthService
from app.modules.linkedin.schemas import LinkedInSyncRequest, LinkedInTextImportRequest
from app.modules.linkedin.service import LinkedInService
from app.modules.subscription.quota import require_ai_quota

router = APIRouter(prefix="/linkedin", tags=["LinkedIn Profile Import"])
ai_linkedin_rate_limit = rate_limit_dependency(
    scope="ai_linkedin",
    max_requests=10,
    window_seconds=60,
)


def get_linkedin_service() -> LinkedInService:
    return LinkedInService()


@router.post(
    "/import-text",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(ai_linkedin_rate_limit), Depends(require_ai_quota)],
)
async def import_linkedin_text(
    payload: LinkedInTextImportRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[LinkedInService, Depends(get_linkedin_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.import_from_text(
        db,
        user,
        raw_text=payload.profile_text,
        source_type="public_text",
        linkedin_url=payload.linkedin_url,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post(
    "/import-pdf",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(ai_linkedin_rate_limit), Depends(require_ai_quota)],
)
async def import_linkedin_pdf(
    request: Request,
    file: Annotated[UploadFile, File(...)],
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[LinkedInService, Depends(get_linkedin_service)],
    linkedin_url: Annotated[str | None, Form()] = None,
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    file_bytes = await file.read()
    result = await service.import_from_pdf(
        db,
        user,
        file_name=file.filename or "linkedin_profile.pdf",
        file_bytes=file_bytes,
        linkedin_url=linkedin_url,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post("/sync/{import_id}")
async def sync_linkedin_import(
    import_id: uuid.UUID,
    payload: LinkedInSyncRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[LinkedInService, Depends(get_linkedin_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.sync_to_profile(
        db,
        user,
        import_id,
        payload,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.get("/imports")
async def list_linkedin_imports(
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[LinkedInService, Depends(get_linkedin_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    items = await service.list_imports(db, user.id)
    return build_success_envelope(
        [item.model_dump(mode="json") for item in items],
        request.state.request_id,
    )
