from typing import Annotated

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import build_success_envelope
from app.core.security import AuthenticatedUser, get_current_user
from app.modules.auth.service import AuthService
from app.modules.profile.schemas import ProfileUpdateRequest
from app.modules.profile.service import ProfileService

router = APIRouter(prefix="/users", tags=["User Profile"])


@router.get("/profile")
async def get_profile(
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    profile = await ProfileService.get_full_profile(db, user)
    return build_success_envelope(profile.model_dump(mode="json"), request.state.request_id)


@router.put("/profile")
async def update_profile(
    payload: ProfileUpdateRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    ip_address = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")
    profile = await ProfileService.update_full_profile(
        db,
        user,
        payload,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    return build_success_envelope(profile.model_dump(mode="json"), request.state.request_id)
