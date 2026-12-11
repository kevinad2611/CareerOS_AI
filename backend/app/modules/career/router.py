import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import build_success_envelope
from app.core.rate_limit import rate_limit_dependency
from app.core.security import AuthenticatedUser, get_current_user
from app.modules.auth.service import AuthService
from app.modules.career.schemas import (
    CareerRoadmapRequest,
    DeliverableDraftRequest,
    MilestoneToggleRequest,
    SkillGapRequest,
)
from app.modules.career.service import CareerService
from app.modules.subscription.quota import require_ai_quota

router = APIRouter(prefix="/career", tags=["Career Coach"])
ai_career_rate_limit = rate_limit_dependency(scope="ai_career", max_requests=10, window_seconds=60)


def get_career_service() -> CareerService:
    return CareerService()


@router.post("/roadmap", dependencies=[Depends(ai_career_rate_limit), Depends(require_ai_quota)])
async def generate_roadmap(
    payload: CareerRoadmapRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[CareerService, Depends(get_career_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.generate_roadmap(
        db,
        user,
        payload,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post("/skill-gap", dependencies=[Depends(ai_career_rate_limit)])
async def analyze_skill_gap(
    payload: SkillGapRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[CareerService, Depends(get_career_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.analyze_skill_gap(
        db,
        user,
        payload,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.get("/roadmap")
async def get_latest_roadmap(
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[CareerService, Depends(get_career_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    state = await service.get_latest_career_state(db, user.id)
    return build_success_envelope(state.model_dump(mode="json"), request.state.request_id)


@router.patch("/roadmap/{roadmap_id}/milestones")
async def toggle_roadmap_milestone(
    roadmap_id: uuid.UUID,
    payload: MilestoneToggleRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[CareerService, Depends(get_career_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    updated = await service.toggle_milestone(
        db,
        user.id,
        roadmap_id=roadmap_id,
        index=payload.index,
        completed=payload.completed,
    )
    return build_success_envelope(updated.model_dump(mode="json"), request.state.request_id)


@router.post(
    "/roadmap/{roadmap_id}/draft-deliverable",
    dependencies=[Depends(ai_career_rate_limit), Depends(require_ai_quota)],
)
async def draft_milestone_deliverable(
    roadmap_id: uuid.UUID,
    payload: DeliverableDraftRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[CareerService, Depends(get_career_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.draft_milestone_deliverable(
        db,
        user,
        roadmap_id=roadmap_id,
        payload=payload,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)
