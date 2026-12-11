import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import build_success_envelope
from app.core.rate_limit import rate_limit_dependency
from app.core.security import AuthenticatedUser, get_current_user
from app.modules.auth.service import AuthService
from app.modules.learning.schemas import LearningGenerateRequest, LearningItemUpdateRequest
from app.modules.learning.service import LearningService
from app.modules.subscription.quota import require_ai_quota

router = APIRouter(prefix="/learning", tags=["Learning Recommendation Engine"])
ai_learning_rate_limit = rate_limit_dependency(
    scope="ai_learning",
    max_requests=10,
    window_seconds=60,
)


def get_learning_service() -> LearningService:
    return LearningService()


@router.post(
    "/recommendations",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(ai_learning_rate_limit), Depends(require_ai_quota)],
)
async def generate_learning_recommendations(
    payload: LearningGenerateRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[LearningService, Depends(get_learning_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.generate_recommendations(
        db,
        user,
        payload,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.get("/plans")
async def list_learning_plans(
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[LearningService, Depends(get_learning_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    items = await service.list_plans(db, user.id)
    return build_success_envelope(
        [item.model_dump(mode="json") for item in items],
        request.state.request_id,
    )


@router.patch("/items/{item_id}")
async def update_learning_item(
    item_id: uuid.UUID,
    payload: LearningItemUpdateRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[LearningService, Depends(get_learning_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.update_item(db, user, item_id, payload)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)
