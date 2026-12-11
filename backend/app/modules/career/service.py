import uuid
from datetime import UTC, datetime
from typing import Any

from fastapi import status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.core.i18n import build_language_constraint
from app.modules.ai_gateway.embeddings import RoleBenchmarkStore
from app.modules.ai_gateway.schemas import AIFeature, PromptSpec
from app.modules.ai_gateway.seed_benchmarks import ROLE_BENCHMARKS
from app.modules.ai_gateway.service import AIGatewayService
from app.modules.audit.service import AuditService
from app.modules.auth.models import User
from app.modules.career.models import CareerRoadmap, SkillGap
from app.modules.career.schemas import (
    CareerRoadmapLLMOutput,
    CareerRoadmapRequest,
    CareerRoadmapResponse,
    CareerStateResponse,
    CertificationSuggestion,
    MissingSkillItem,
    RoadmapMilestone,
    SkillGapLLMOutput,
    SkillGapRequest,
    SkillGapResponse,
)
from app.modules.profile.service import ProfileService
from app.modules.profile.taxonomy import format_taxonomy_path


class CareerService:
    """SF-04 AI Career Coach service (12-Month Roadmap & Skill Gap via AI Gateway + Qdrant)."""

    def __init__(
        self,
        ai_gateway: AIGatewayService | None = None,
        benchmark_store: RoleBenchmarkStore | None = None,
    ) -> None:
        self._ai_gateway = ai_gateway or AIGatewayService()
        self._benchmark_store = benchmark_store or RoleBenchmarkStore()

    async def _fetch_benchmarks(
        self,
        *,
        user_class: str,
        target_role: str,
        current_skills: list[str],
        industry_group_code: str | None = None,
    ) -> list[dict[str, Any]]:
        try:
            found = await self._benchmark_store.search_role_benchmarks(
                target_role=target_role,
                current_skills=current_skills,
                limit=2,
            )
            if found:
                return found
        except Exception:
            pass

        if industry_group_code:
            by_group = [
                b for b in ROLE_BENCHMARKS if b.get("industry_group_code") == industry_group_code
            ]
            if by_group:
                return by_group[:3]

        matched = [b for b in ROLE_BENCHMARKS if b.get("user_class") == user_class]
        return matched or ROLE_BENCHMARKS[:2]

    async def generate_roadmap(
        self,
        db: AsyncSession,
        user: User,
        payload: CareerRoadmapRequest,
        *,
        ip_address: str | None = None,
        user_agent: str | None = None,
    ) -> CareerRoadmapResponse:
        profile = await ProfileService.get_full_profile(db, user)
        current_skills = [s.name for s in profile.skills]
        eff_group = payload.industry_group_code or profile.industry_group_code
        eff_sector = payload.industry_sector_code or (
            profile.industry_sector_code if not payload.industry_group_code else None
        )
        eff_spec = payload.specialization_code or (
            profile.specialization_code if not payload.industry_group_code else None
        )
        benchmarks = await self._fetch_benchmarks(
            user_class=user.user_class,
            target_role=payload.target_role,
            current_skills=current_skills,
            industry_group_code=eff_group,
        )

        taxonomy_path = format_taxonomy_path(
            eff_group,
            eff_sector,
            eff_spec,
            language=payload.language,
        )

        prompt_spec = PromptSpec(
            role=(
                "Principal Career Strategist and Industry Coach specializing in structured "
                "12-month career transitions across Technology & Data, Business/Marketing/"
                "Supply Chain, Engineering/Manufacturing/Construction, and Healthcare/Education/"
                "Services."
            ),
            context={
                "user_class": user.user_class,
                "career_taxonomy_path": taxonomy_path,
                "industry_group_code": eff_group,
                "industry_sector_code": eff_sector,
                "specialization_code": eff_spec,
                "current_role": payload.current_role,
                "target_role": payload.target_role,
                "output_language": payload.language.value,
                "current_skills": current_skills,
                "existing_certifications": [c.name for c in profile.certifications],
                "industry_benchmarks": benchmarks,
            },
            task=(
                "Create a structured 12-Month Career Roadmap (Q1 through Q4) transitioning the "
                "candidate from current_role to target_role with at least 12 concrete, measurable "
                "monthly actions (at least 1 per month 1..12) and 2 to 4 relevant certifications."
            ),
            constraints=[
                "Every milestone must include a concrete hands-on deliverable (lab, repo, doc).",
                "Do not suggest certifications the candidate already holds in CONTEXT.",
                "Align Q1=months 1-3, Q2=months 4-6, Q3=months 7-9, Q4=months 10-12.",
                build_language_constraint(
                    payload.language,
                    domain="career roadmap (title, action, deliverable, certification reason)",
                ),
            ],
            output_schema=CareerRoadmapLLMOutput.model_json_schema(),
            validation=[
                "roadmap array MUST contain at least 12 items covering months 1 to 12.",
                "certification_suggestions array MUST contain at least 2 industry certifications.",
            ],
        )

        gateway_res = await self._ai_gateway.execute(
            db,
            user_id=user.id,
            feature=AIFeature.CAREER_ROADMAP,
            prompt_spec=prompt_spec,
            response_schema=CareerRoadmapLLMOutput,
        )
        output = gateway_res.data
        now = datetime.now(UTC)

        record = CareerRoadmap(
            id=uuid.uuid4(),
            user_id=user.id,
            resume_id=payload.resume_id,
            current_role=payload.current_role,
            target_role=payload.target_role,
            duration_months=12,
            roadmap=[m.model_dump(mode="json") for m in output.roadmap],
            certification_suggestions=[
                c.model_dump(mode="json") for c in output.certification_suggestions
            ],
            model_used=gateway_res.model,
            created_at=now,
            updated_at=now,
        )
        db.add(record)
        await db.flush()

        await AuditService.log_event(
            db,
            action="career.roadmap_generated",
            resource_type="career_roadmap",
            user_id=user.id,
            resource_id=record.id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={
                "current_role": payload.current_role,
                "target_role": payload.target_role,
                "actions_count": len(output.roadmap),
            },
        )
        await db.commit()
        return self._map_roadmap(record)

    async def analyze_skill_gap(
        self,
        db: AsyncSession,
        user: User,
        payload: SkillGapRequest,
        *,
        ip_address: str | None = None,
        user_agent: str | None = None,
    ) -> SkillGapResponse:
        profile = await ProfileService.get_full_profile(db, user)
        merged_skills = list(
            dict.fromkeys(
                [s.strip() for s in payload.current_skills if s.strip()]
                + [s.name for s in profile.skills]
            )
        )
        eff_group = payload.industry_group_code or profile.industry_group_code
        eff_sector = payload.industry_sector_code or (
            profile.industry_sector_code if not payload.industry_group_code else None
        )
        eff_spec = payload.specialization_code or (
            profile.specialization_code if not payload.industry_group_code else None
        )
        benchmarks = await self._fetch_benchmarks(
            user_class=user.user_class,
            target_role=payload.target_role,
            current_skills=merged_skills,
            industry_group_code=eff_group,
        )

        taxonomy_path = format_taxonomy_path(
            eff_group,
            eff_sector,
            eff_spec,
            language=payload.language,
        )

        prompt_spec = PromptSpec(
            role=(
                "Principal Competency Architect performing role-specific Skill Gap Analysis "
                "calibrated to the candidate's 3-level career industry taxonomy."
            ),
            context={
                "user_class": user.user_class,
                "career_taxonomy_path": taxonomy_path,
                "industry_group_code": eff_group,
                "industry_sector_code": eff_sector,
                "specialization_code": eff_spec,
                "current_role": payload.current_role,
                "target_role": payload.target_role,
                "output_language": payload.language.value,
                "candidate_skills": merged_skills,
                "role_benchmarks": benchmarks,
            },
            task=(
                "Compare candidate_skills against target_role and role_benchmarks. Calculate "
                "readiness_score (0-100), list matched_skills, identify prioritized missing_skills "
                "(high/medium/low with current_level, required_level, recommended_action), and "
                "suggest target certifications."
            ),
            constraints=[
                "Ground missing_skills in role_benchmarks and real-world target_role expectations.",
                "Never classify a skill in candidate_skills as current_level='none'.",
                build_language_constraint(
                    payload.language,
                    domain="skill gap analysis (recommended_action, certification reason)",
                ),
            ],
            output_schema=SkillGapLLMOutput.model_json_schema(),
            validation=[
                "readiness_score must be an integer between 0 and 100.",
                "missing_skills must contain at least 1 prioritized gap.",
                "certification_suggestions must contain at least 2 entries.",
            ],
        )

        gateway_res = await self._ai_gateway.execute(
            db,
            user_id=user.id,
            feature=AIFeature.SKILL_GAP_ANALYSIS,
            prompt_spec=prompt_spec,
            response_schema=SkillGapLLMOutput,
        )
        output = gateway_res.data
        now = datetime.now(UTC)

        record = SkillGap(
            id=uuid.uuid4(),
            user_id=user.id,
            roadmap_id=payload.roadmap_id,
            current_role=payload.current_role,
            target_role=payload.target_role,
            readiness_score=output.readiness_score,
            matched_skills=output.matched_skills,
            missing_skills=[m.model_dump(mode="json") for m in output.missing_skills],
            certification_suggestions=[
                c.model_dump(mode="json") for c in output.certification_suggestions
            ],
            model_used=gateway_res.model,
            created_at=now,
        )
        db.add(record)
        await db.flush()

        await AuditService.log_event(
            db,
            action="career.skill_gap_analyzed",
            resource_type="skill_gap",
            user_id=user.id,
            resource_id=record.id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={"readiness_score": output.readiness_score},
        )
        await db.commit()
        return self._map_skill_gap(record)

    async def get_latest_career_state(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
    ) -> CareerStateResponse:
        roadmap = await db.scalar(
            select(CareerRoadmap)
            .where(CareerRoadmap.user_id == user_id)
            .order_by(CareerRoadmap.created_at.desc())
            .limit(1)
        )
        skill_gap = await db.scalar(
            select(SkillGap)
            .where(SkillGap.user_id == user_id)
            .order_by(SkillGap.created_at.desc())
            .limit(1)
        )
        return CareerStateResponse(
            latest_roadmap=self._map_roadmap(roadmap) if roadmap else None,
            latest_skill_gap=self._map_skill_gap(skill_gap) if skill_gap else None,
        )

    async def toggle_milestone(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
        *,
        roadmap_id: uuid.UUID,
        index: int,
        completed: bool,
    ) -> CareerRoadmapResponse:
        roadmap = await db.scalar(
            select(CareerRoadmap).where(
                CareerRoadmap.id == roadmap_id,
                CareerRoadmap.user_id == user_id,
            )
        )
        if roadmap is None:
            raise AppException(
                code="ROADMAP_NOT_FOUND",
                message="Career roadmap was not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        items = [dict(item) for item in roadmap.roadmap]
        if index >= len(items):
            raise AppException(
                code="INVALID_MILESTONE_INDEX",
                message="Milestone index out of range.",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        items[index]["completed"] = completed
        roadmap.roadmap = items
        roadmap.updated_at = datetime.now(UTC)
        await db.commit()
        return self._map_roadmap(roadmap)

    @staticmethod
    def _map_roadmap(row: CareerRoadmap) -> CareerRoadmapResponse:
        return CareerRoadmapResponse(
            roadmap_id=row.id,
            current_role=row.current_role,
            target_role=row.target_role,
            duration_months=row.duration_months,
            roadmap=[RoadmapMilestone.model_validate(item) for item in row.roadmap],
            certification_suggestions=[
                CertificationSuggestion.model_validate(c) for c in row.certification_suggestions
            ],
            model_used=row.model_used,
            created_at=row.created_at,
        )

    @staticmethod
    def _map_skill_gap(row: SkillGap) -> SkillGapResponse:
        return SkillGapResponse(
            skill_gap_id=row.id,
            current_role=row.current_role,
            target_role=row.target_role,
            readiness_score=row.readiness_score,
            matched_skills=[str(s) for s in row.matched_skills],
            missing_skills=[MissingSkillItem.model_validate(m) for m in row.missing_skills],
            certification_suggestions=[
                CertificationSuggestion.model_validate(c) for c in row.certification_suggestions
            ],
            model_used=row.model_used,
            created_at=row.created_at,
        )
