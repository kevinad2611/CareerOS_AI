import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import build_success_envelope
from app.core.rate_limit import rate_limit_dependency
from app.core.security import AuthenticatedUser, get_current_user
from app.modules.auth.service import AuthService
from app.modules.interview.schemas import CreateInterviewSessionRequest, SubmitAnswerRequest
from app.modules.interview.service import InterviewService
from app.modules.subscription.quota import require_ai_quota

router = APIRouter(prefix="/interview", tags=["AI Interview Coach"])
ai_interview_rate_limit = rate_limit_dependency(
    scope="ai_interview",
    max_requests=12,
    window_seconds=60,
)


def get_interview_service() -> InterviewService:
    return InterviewService()


@router.post(
    "/sessions",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(ai_interview_rate_limit), Depends(require_ai_quota)],
)
async def create_interview_session(
    payload: CreateInterviewSessionRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[InterviewService, Depends(get_interview_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.create_session(
        db,
        user,
        payload,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.get("/sessions")
async def list_interview_sessions(
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[InterviewService, Depends(get_interview_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    items = await service.list_sessions(db, user.id)
    return build_success_envelope(
        [item.model_dump(mode="json") for item in items],
        request.state.request_id,
    )


@router.get("/sessions/{session_id}")
async def get_interview_session(
    session_id: uuid.UUID,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[InterviewService, Depends(get_interview_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.get_session(db, user.id, session_id)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post("/sessions/{session_id}/answers", dependencies=[Depends(ai_interview_rate_limit)])
async def submit_interview_answer(
    session_id: uuid.UUID,
    payload: SubmitAnswerRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[InterviewService, Depends(get_interview_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.submit_answer(db, user, session_id, payload)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.post("/sessions/{session_id}/complete", dependencies=[Depends(ai_interview_rate_limit)])
async def complete_interview_session(
    session_id: uuid.UUID,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[InterviewService, Depends(get_interview_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.complete_session(db, user, session_id)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)
