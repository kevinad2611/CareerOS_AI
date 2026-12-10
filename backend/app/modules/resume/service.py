import uuid
from datetime import UTC, datetime

from fastapi import status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.core.i18n import OutputLanguage, build_language_constraint
from app.core.storage import R2StorageClient
from app.modules.ai_gateway.schemas import AIFeature, PromptSpec
from app.modules.ai_gateway.service import AIGatewayService
from app.modules.audit.service import AuditService
from app.modules.auth.models import User
from app.modules.resume.models import Resume, ResumeAnalysis
from app.modules.resume.parser import validate_and_parse_resume
from app.modules.resume.schemas import (
    ATSAnalysisLLMOutput,
    RecommendationItem,
    ResumeAnalysisResponse,
    ResumeDetailResponse,
    ResumeListItem,
    ResumeUploadResponse,
    ScoreBreakdown,
)


class ResumeService:
    """SF-03 AI Resume Analyzer service (Upload, Parse, ATS Analysis via AI Gateway)."""

    def __init__(
        self,
        storage_client: R2StorageClient | None = None,
        ai_gateway: AIGatewayService | None = None,
    ) -> None:
        self._storage = storage_client or R2StorageClient()
        self._ai_gateway = ai_gateway or AIGatewayService()

    async def upload_resume(
        self,
        db: AsyncSession,
        user: User,
        *,
        file_name: str,
        data: bytes,
        ip_address: str | None = None,
        user_agent: str | None = None,
    ) -> ResumeUploadResponse:
        parsed = validate_and_parse_resume(file_name, data)

        resume_id = uuid.uuid4()
        object_key = f"resumes/{user.id}/{resume_id}.{parsed.extension}"
        file_url = self._storage.upload_bytes(
            object_key=object_key,
            data=data,
            content_type=parsed.detected_mime,
        )

        now = datetime.now(UTC)
        resume = Resume(
            id=resume_id,
            user_id=user.id,
            file_name=file_name[:255],
            file_url=file_url,
            r2_object_key=object_key,
            mime_type=parsed.detected_mime,
            file_size_bytes=len(data),
            parsed_text=parsed.extracted_text,
            parsed_sections=parsed.sections,
            parse_status="parsed",
            created_at=now,
            updated_at=now,
        )
        db.add(resume)
        await db.flush()

        await AuditService.log_event(
            db,
            action="resume.uploaded",
            resource_type="resume",
            user_id=user.id,
            resource_id=resume.id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={"mime_type": parsed.detected_mime, "size_bytes": len(data)},
        )
        await db.commit()

        return ResumeUploadResponse(
            resume_id=resume.id,
            file_name=resume.file_name,
            file_url=resume.file_url,
            file_size_bytes=resume.file_size_bytes,
            mime_type=resume.mime_type,
            parse_status=resume.parse_status,
            extracted_char_count=len(parsed.extracted_text),
            created_at=now,
        )

    async def list_resumes(self, db: AsyncSession, user_id: uuid.UUID) -> list[ResumeListItem]:
        resumes = (
            await db.scalars(
                select(Resume)
                .where(Resume.user_id == user_id, Resume.deleted_at.is_(None))
                .order_by(Resume.created_at.desc())
            )
        ).all()

        items: list[ResumeListItem] = []
        for resume in resumes:
            latest_score = await db.scalar(
                select(ResumeAnalysis.ats_score)
                .where(ResumeAnalysis.resume_id == resume.id)
                .order_by(ResumeAnalysis.created_at.desc())
                .limit(1)
            )
            items.append(
                ResumeListItem(
                    resume_id=resume.id,
                    file_name=resume.file_name,
                    file_url=resume.file_url,
                    file_size_bytes=resume.file_size_bytes,
                    mime_type=resume.mime_type,
                    parse_status=resume.parse_status,
                    latest_ats_score=latest_score,
                    created_at=resume.created_at,
                )
            )
        return items

    async def get_resume_detail(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
        resume_id: uuid.UUID,
    ) -> ResumeDetailResponse:
        resume = await db.scalar(
            select(Resume).where(
                Resume.id == resume_id,
                Resume.user_id == user_id,
                Resume.deleted_at.is_(None),
            )
        )
        if resume is None:
            raise AppException(
                code="RESUME_NOT_FOUND",
                message="Resume was not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        analysis_row = await db.scalar(
            select(ResumeAnalysis)
            .where(ResumeAnalysis.resume_id == resume.id, ResumeAnalysis.user_id == user_id)
            .order_by(ResumeAnalysis.created_at.desc())
            .limit(1)
        )
        latest_analysis = (
            self._map_analysis_row(analysis_row, latency_ms=0) if analysis_row else None
        )

        return ResumeDetailResponse(
            resume_id=resume.id,
            file_name=resume.file_name,
            file_url=resume.file_url,
            file_size_bytes=resume.file_size_bytes,
            mime_type=resume.mime_type,
            parse_status=resume.parse_status,
            parsed_sections={str(k): str(v) for k, v in (resume.parsed_sections or {}).items()},
            created_at=resume.created_at,
            latest_analysis=latest_analysis,
        )

    async def analyze_resume(
        self,
        db: AsyncSession,
        user: User,
        *,
        resume_id: uuid.UUID,
        target_role: str | None = None,
        language: OutputLanguage = OutputLanguage.VI,
        ip_address: str | None = None,
        user_agent: str | None = None,
    ) -> ResumeAnalysisResponse:
        resume = await db.scalar(
            select(Resume).where(
                Resume.id == resume_id,
                Resume.user_id == user.id,
                Resume.deleted_at.is_(None),
            )
        )
        if resume is None:
            raise AppException(
                code="RESUME_NOT_FOUND",
                message="Resume was not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        if not resume.parsed_text:
            raise AppException(
                code="RESUME_NOT_PARSED",
                message="Resume text is unavailable for analysis.",
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            )

        prompt_spec = PromptSpec(
            role=(
                "Principal Technical Recruiter and ATS Optimization Specialist for "
                "IT Support, OT Engineer, Data Analyst, Software/System Engineer, and IT Manager."
            ),
            context={
                "user_class": user.user_class,
                "target_role": target_role or "Best-fit next role for this candidate",
                "output_language": language.value,
                "detected_sections": resume.parsed_sections,
                "resume_text": resume.parsed_text[:12000],
            },
            task=(
                "Evaluate the candidate's resume for ATS compatibility, compute an overall "
                "ATS score (0-100) with 4 component scores, write a crisp 2-4 sentence summary, "
                "extract all concrete technical/domain skills, and provide strengths, weaknesses, "
                "and actionable prioritized recommendations."
            ),
            constraints=[
                "Never invent skills, metrics, employers, or certifications not in CONTEXT.",
                "Provide at least 3 strengths, 3 weaknesses, and 3 concrete recommendations.",
                build_language_constraint(
                    language,
                    domain="resume analysis (summary, strengths, weaknesses, recommendations)",
                ),
            ],
            output_schema=ATSAnalysisLLMOutput.model_json_schema(),
            validation=[
                "ats_score and all score_breakdown values must be integers between 0 and 100.",
                "extracted_skills must contain at least 1 skill string.",
                "strengths, weaknesses, and recommendations must each contain at least 3 items.",
            ],
        )

        gateway_res = await self._ai_gateway.execute(
            db,
            user_id=user.id,
            feature=AIFeature.RESUME_ATS_ANALYSIS,
            prompt_spec=prompt_spec,
            response_schema=ATSAnalysisLLMOutput,
        )
        output = gateway_res.data
        now = datetime.now(UTC)

        analysis = ResumeAnalysis(
            id=uuid.uuid4(),
            resume_id=resume.id,
            user_id=user.id,
            target_role=target_role,
            ats_score=output.ats_score,
            score_breakdown=output.score_breakdown.model_dump(mode="json"),
            summary=output.summary,
            extracted_skills=output.extracted_skills,
            strengths=output.strengths,
            weaknesses=output.weaknesses,
            recommendations=[r.model_dump(mode="json") for r in output.recommendations],
            model_used=gateway_res.model,
            created_at=now,
        )
        db.add(analysis)
        await db.flush()

        await AuditService.log_event(
            db,
            action="resume.analyzed",
            resource_type="resume_analysis",
            user_id=user.id,
            resource_id=analysis.id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={"ats_score": output.ats_score, "model_used": gateway_res.model},
        )
        await db.commit()

        return self._map_analysis_row(analysis, latency_ms=gateway_res.latency_ms)

    @staticmethod
    def _map_analysis_row(
        row: ResumeAnalysis,
        *,
        latency_ms: int,
    ) -> ResumeAnalysisResponse:
        return ResumeAnalysisResponse(
            analysis_id=row.id,
            resume_id=row.resume_id,
            target_role=row.target_role,
            ats_score=row.ats_score,
            score_breakdown=ScoreBreakdown.model_validate(row.score_breakdown),
            summary=row.summary,
            extracted_skills=[str(s) for s in row.extracted_skills],
            strengths=[str(s) for s in row.strengths],
            weaknesses=[str(w) for w in row.weaknesses],
            recommendations=[
                RecommendationItem.model_validate(item) for item in row.recommendations
            ],
            model_used=row.model_used,
            latency_ms=latency_ms,
            created_at=row.created_at,
        )
