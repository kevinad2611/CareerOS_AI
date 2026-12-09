from typing import Annotated

from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import build_success_envelope
from app.core.rate_limit import rate_limit_dependency
from app.core.security import AuthenticatedUser, get_current_user
from app.modules.auth.service import AuthService
from app.modules.portfolio.schemas import PortfolioGenerateRequest
from app.modules.portfolio.service import PortfolioService
from app.modules.subscription.quota import require_ai_quota

router = APIRouter(prefix="/portfolio", tags=["Portfolio Generator"])
ai_portfolio_rate_limit = rate_limit_dependency(
    scope="ai_portfolio",
    max_requests=10,
    window_seconds=60,
)


def get_portfolio_service() -> PortfolioService:
    return PortfolioService()


@router.post(
    "/generate",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(ai_portfolio_rate_limit), Depends(require_ai_quota)],
)
async def generate_portfolio(
    payload: PortfolioGenerateRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[PortfolioService, Depends(get_portfolio_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.generate_portfolio(
        db,
        user,
        payload,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.get("")
async def list_portfolios(
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[PortfolioService, Depends(get_portfolio_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    items = await service.list_user_portfolios(db, user.id)
    return build_success_envelope(
        [item.model_dump(mode="json") for item in items],
        request.state.request_id,
    )


@router.get("/public/{slug}")
async def get_public_portfolio(
    slug: str,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[PortfolioService, Depends(get_portfolio_service)],
) -> dict[str, object]:
    result = await service.get_public_portfolio(db, slug)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)
