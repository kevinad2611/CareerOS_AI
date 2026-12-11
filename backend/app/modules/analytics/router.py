import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import build_success_envelope
from app.core.security import AuthenticatedUser, get_current_user
from app.modules.analytics.schemas import (
    CareerGoalCreateRequest,
    CareerGoalUpdateRequest,
    TrackEventRequest,
)
from app.modules.analytics.service import AnalyticsService
from app.modules.auth.service import AuthService

router = APIRouter(prefix="/analytics", tags=["Career Analytics"])


@router.get("/overview")
async def get_analytics_overview(
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await AnalyticsService.get_overview(db, user)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post("/goals", status_code=status.HTTP_201_CREATED)
async def create_career_goal(
    payload: CareerGoalCreateRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await AnalyticsService.create_goal(db, user, payload)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.patch("/goals/{goal_id}")
async def update_career_goal(
    goal_id: uuid.UUID,
    payload: CareerGoalUpdateRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await AnalyticsService.update_goal(db, user, goal_id, payload)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.delete("/goals/{goal_id}")
async def delete_career_goal(
    goal_id: uuid.UUID,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    await AnalyticsService.delete_goal(db, user, goal_id)
    return build_success_envelope({"deleted": True}, request.state.request_id)


@router.post("/events", status_code=status.HTTP_201_CREATED)
async def track_analytics_event(
    payload: TrackEventRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    await AnalyticsService.track_event(
        db,
        user_id=user.id,
        event_name=payload.event_name,
        session_id=payload.session_id,
        context=payload.context,
        metadata=payload.metadata,
    )
    await db.commit()
    return build_success_envelope({"tracked": True}, request.state.request_id)
