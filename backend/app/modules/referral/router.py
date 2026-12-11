from typing import Annotated

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import build_success_envelope
from app.core.security import AuthenticatedUser, get_current_user
from app.modules.auth.service import AuthService
from app.modules.referral.schemas import ApplyReferralCodeRequest
from app.modules.referral.service import ReferralService

router = APIRouter(prefix="/referral", tags=["Referral Program"])


@router.get("/me")
async def get_my_referral(
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await ReferralService.get_dashboard(db, user)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post("/apply")
async def apply_referral_code(
    payload: ApplyReferralCodeRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await ReferralService.apply_referral_code(db, user, payload.referral_code)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)
