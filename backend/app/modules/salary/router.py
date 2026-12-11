import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import build_success_envelope
from app.core.rate_limit import rate_limit_dependency
from app.core.security import AuthenticatedUser, get_current_user
from app.modules.auth.service import AuthService
from app.modules.salary.schemas import SalaryAnalyzeRequest
from app.modules.salary.service import SalaryService
from app.modules.subscription.quota import require_ai_quota

router = APIRouter(prefix="/salary", tags=["Salary Intelligence"])
ai_salary_rate_limit = rate_limit_dependency(
    scope="ai_salary",
    max_requests=10,
    window_seconds=60,
)


def get_salary_service() -> SalaryService:
    return SalaryService()


@router.post(
    "/analyze",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(ai_salary_rate_limit), Depends(require_ai_quota)],
)
async def analyze_salary(
    payload: SalaryAnalyzeRequest,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[SalaryService, Depends(get_salary_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.analyze_salary(
        db,
        user,
        payload,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)


@router.get("/reports")
async def list_salary_reports(
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[SalaryService, Depends(get_salary_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    items = await service.list_reports(db, user.id)
    return build_success_envelope(
        [item.model_dump(mode="json") for item in items],
        request.state.request_id,
    )


@router.get("/reports/{report_id}")
async def get_salary_report(
    report_id: uuid.UUID,
    request: Request,
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    service: Annotated[SalaryService, Depends(get_salary_service)],
) -> dict[str, object]:
    user = await AuthService.get_user_by_supabase_uid(db, current_user.user_id)
    result = await service.get_report(db, user.id, report_id)
    return build_success_envelope(result.model_dump(mode="json"), request.state.request_id)
