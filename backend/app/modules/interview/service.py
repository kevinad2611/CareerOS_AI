import uuid
from datetime import UTC, datetime

from fastapi import status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.core.i18n import OutputLanguage, build_language_constraint
from app.modules.ai_gateway.schemas import AIFeature, PromptSpec
from app.modules.ai_gateway.service import AIGatewayService
from app.modules.audit.service import AuditService
from app.modules.auth.models import User
from app.modules.interview.models import InterviewAnswer, InterviewQuestion, InterviewSession
from app.modules.interview.schemas import (
    AnswerEvaluationLLMOutput,
    AnswerInputMode,
    CreateInterviewSessionRequest,
    GeneratedQuestionsLLMOutput,
    ImprovementPlanLLMOutput,
    InterviewAnswerResponse,
    InterviewDifficulty,
    InterviewQuestionResponse,
    InterviewSessionDetail,
    InterviewSessionSummary,
    InterviewType,
    RubricBreakdown,
    SubmitAnswerRequest,
)
from app.modules.profile.service import ProfileService
from app.modules.profile.taxonomy import format_taxonomy_path
from app.modules.subscription.quota import require_entitlement
from app.modules.subscription.schemas import SubscriptionTier

_INTERVIEW_TYPE_GUIDE: dict[InterviewType, str] = {
    InterviewType.HR: (
        "Behavioral, motivation, cultural fit, conflict resolution, and career trajectory "
        "questions evaluated using the STAR framework."
    ),
    InterviewType.TECHNICAL: (
        "Role-specific technical architecture, problem solving, troubleshooting, tools, and "
        "real-world scenario questions grounded in the candidate's domain."
    ),
    InterviewType.LEADERSHIP: (
        "Executive stakeholder management, team scaling, strategy, budgeting, cross-functional "
        "decision making, and organizational impact questions."
    ),
    InterviewType.VOICE: (
        "Concise, conversational spoken interview prompts optimized for verbal answers (60-120s) "
        "covering both behavioral clarity and practical expertise."
    ),
}


class InterviewService:
    """Growth v2.1 Release 2.0 — AI Interview Coach (FR-101..FR-105)."""

    def __init__(self, ai_gateway: AIGatewayService | None = None) -> None:
        self._ai_gateway = ai_gateway or AIGatewayService()

    async def create_session(
        self,
        db: AsyncSession,
        user: User,
        payload: CreateInterviewSessionRequest,
        *,
        ip_address: str | None = None,
        user_agent: str | None = None,
    ) -> InterviewSessionDetail:
        if (
            payload.interview_type in (InterviewType.LEADERSHIP, InterviewType.VOICE)
            or payload.difficulty == InterviewDifficulty.MANAGER
        ):
            await require_entitlement(
                db,
                user.id,
                flag="leadership_voice_interview",
                required_tier=SubscriptionTier.PROFESSIONAL,
                message=(
                    "Phỏng vấn Lãnh đạo (Leadership), Phỏng vấn Giọng nói (Voice) và cấp bậc "
                    "Manager / Director thuộc Gói Professional (299.000 VNĐ/30 ngày)."
                ),
            )

        profile = await ProfileService.get_full_profile(db, user)
        taxonomy_path = format_taxonomy_path(
            profile.industry_group_code,
            profile.industry_sector_code,
            profile.specialization_code,
            language=payload.language,
        )

        prompt_spec = PromptSpec(
            role=(
                "Principal Hiring Bar-Raiser and AI Interview Coach designing realistic, "
                "calibrated interview questions for the candidate's target role."
            ),
            context={
                "target_role": payload.target_role,
                "interview_type": payload.interview_type.value,
                "interview_guidance": _INTERVIEW_TYPE_GUIDE[payload.interview_type],
                "difficulty": payload.difficulty.value,
                "question_count": payload.question_count,
                "output_language": payload.language.value,
                "career_taxonomy_path": taxonomy_path,
                "candidate_current_role": profile.current_role,
                "candidate_skills": [s.name for s in profile.skills][:20],
                "candidate_experience_titles": [
                    f"{e.position} @ {e.company}" for e in profile.experiences[:5]
                ],
            },
            task=(
                f"Generate exactly {payload.question_count} progressive, realistic interview "
                "questions tailored to target_role, interview_type, and difficulty. For each "
                "question include category, question_text, expected_competency, and a concise "
                "sample_outline describing what a strong answer covers."
            ),
            constraints=[
                "Ground questions in real industry scenarios relevant to target_role and taxonomy.",
                "Never invent candidate experiences that are not present in context.",
                build_language_constraint(
                    payload.language,
                    domain="interview questions, competencies, and sample outlines",
                ),
            ],
            output_schema=GeneratedQuestionsLLMOutput.model_json_schema(),
            validation=[
                f"questions list must contain exactly {payload.question_count} distinct questions.",
                "Every text field must strictly match output_language.",
            ],
        )

        gateway_res = await self._ai_gateway.execute(
            db,
            user_id=user.id,
            feature=AIFeature.INTERVIEW_COACH,
            prompt_spec=prompt_spec,
            response_schema=GeneratedQuestionsLLMOutput,
            billable=True,
        )

        now = datetime.now(UTC)
        session = InterviewSession(
            id=uuid.uuid4(),
            user_id=user.id,
            target_role=payload.target_role.strip(),
            interview_type=payload.interview_type.value,
            difficulty=payload.difficulty.value,
            language=payload.language.value,
            status="in_progress",
            model_used=gateway_res.model,
            created_at=now,
            updated_at=now,
        )
        db.add(session)
        await db.flush()

        question_rows: list[InterviewQuestion] = []
        for idx, q in enumerate(gateway_res.data.questions[: payload.question_count], start=1):
            row = InterviewQuestion(
                id=uuid.uuid4(),
                session_id=session.id,
                order_index=idx,
                category=q.category,
                question_text=q.question_text,
                expected_competency=q.expected_competency,
                sample_outline=q.sample_outline,
                created_at=now,
            )
            db.add(row)
            question_rows.append(row)

        await AuditService.log_event(
            db,
            action="interview.session_created",
            resource_type="interview_session",
            user_id=user.id,
            resource_id=session.id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={
                "target_role": session.target_role,
                "interview_type": session.interview_type,
                "question_count": len(question_rows),
            },
        )
        await self._track_event(
            db,
            user.id,
            "InterviewStarted",
            {"session_id": str(session.id), "interview_type": session.interview_type},
        )
        await db.commit()
        return self._build_detail(session, question_rows, {})

    async def list_sessions(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
    ) -> list[InterviewSessionSummary]:
        sessions_res = await db.scalars(
            select(InterviewSession)
            .where(InterviewSession.user_id == user_id, InterviewSession.deleted_at.is_(None))
            .order_by(InterviewSession.created_at.desc())
            .limit(20)
        )
        sessions = sessions_res.all() if sessions_res is not None else []
        if not sessions:
            return []

        session_ids = [s.id for s in sessions]
        q_res = await db.scalars(
            select(InterviewQuestion).where(InterviewQuestion.session_id.in_(session_ids))
        )
        a_res = await db.scalars(
            select(InterviewAnswer).where(InterviewAnswer.session_id.in_(session_ids))
        )
        q_counts: dict[uuid.UUID, int] = {}
        for q in q_res.all() if q_res is not None else []:
            q_counts[q.session_id] = q_counts.get(q.session_id, 0) + 1
        a_counts: dict[uuid.UUID, set[uuid.UUID]] = {}
        for a in a_res.all() if a_res is not None else []:
            a_counts.setdefault(a.session_id, set()).add(a.question_id)

        return [
            InterviewSessionSummary(
                session_id=s.id,
                target_role=s.target_role,
                interview_type=InterviewType(s.interview_type),
                difficulty=InterviewDifficulty(s.difficulty),
                language=OutputLanguage(s.language if s.language in ("vi", "en") else "vi"),
                status=s.status,
                overall_score=s.overall_score,
                question_count=q_counts.get(s.id, 0),
                answered_count=len(a_counts.get(s.id, set())),
                created_at=s.created_at,
                completed_at=s.completed_at,
            )
            for s in sessions
        ]

    async def get_session(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
        session_id: uuid.UUID,
    ) -> InterviewSessionDetail:
        session = await db.scalar(
            select(InterviewSession).where(
                InterviewSession.id == session_id,
                InterviewSession.user_id == user_id,
                InterviewSession.deleted_at.is_(None),
            )
        )
        if session is None:
            raise AppException(
                code="INTERVIEW_SESSION_NOT_FOUND",
                message="Interview session not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        questions_res = await db.scalars(
            select(InterviewQuestion)
            .where(InterviewQuestion.session_id == session.id)
            .order_by(InterviewQuestion.order_index.asc())
        )
        answers_res = await db.scalars(
            select(InterviewAnswer)
            .where(InterviewAnswer.session_id == session.id)
            .order_by(InterviewAnswer.created_at.desc())
        )
        questions = list(questions_res.all() if questions_res is not None else [])
        latest_answer_by_q: dict[uuid.UUID, InterviewAnswer] = {}
        for ans in answers_res.all() if answers_res is not None else []:
            if ans.question_id not in latest_answer_by_q:
                latest_answer_by_q[ans.question_id] = ans

        return self._build_detail(session, questions, latest_answer_by_q)

    async def submit_answer(
        self,
        db: AsyncSession,
        user: User,
        session_id: uuid.UUID,
        payload: SubmitAnswerRequest,
    ) -> InterviewAnswerResponse:
        session = await db.scalar(
            select(InterviewSession).where(
                InterviewSession.id == session_id,
                InterviewSession.user_id == user.id,
                InterviewSession.deleted_at.is_(None),
            )
        )
        if session is None:
            raise AppException(
                code="INTERVIEW_SESSION_NOT_FOUND",
                message="Interview session not found.",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        question = await db.scalar(
            select(InterviewQuestion).where(
                InterviewQuestion.id == payload.question_id,
                InterviewQuestion.session_id == session.id,
            )
        )
        if question is None:
            raise AppException(
                code="INTERVIEW_QUESTION_NOT_FOUND",
                message="Interview question not found in this session.",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        lang = OutputLanguage(session.language if session.language in ("vi", "en") else "vi")
        prompt_spec = PromptSpec(
            role="Senior Hiring Committee Evaluator scoring interview responses objectively.",
            context={
                "target_role": session.target_role,
                "interview_type": session.interview_type,
                "difficulty": session.difficulty,
                "question": question.question_text,
                "expected_competency": question.expected_competency,
                "candidate_answer": payload.answer_text,
                "input_mode": payload.input_mode.value,
                "output_language": lang.value,
            },
            task=(
                "Score the candidate_answer objectively from 0-100 across 4 rubric dimensions "
                "(clarity, technical_depth, star_structure, relevance), list specific strengths "
                "and concrete improvements, and provide a concise ideal_answer example."
            ),
            constraints=[
                "Evaluate strictly based on what the candidate actually wrote or spoke.",
                "Be constructive, specific, and practical.",
                build_language_constraint(lang, domain="interview feedback and ideal answer"),
            ],
            output_schema=AnswerEvaluationLLMOutput.model_json_schema(),
            validation=[
                "All rubric scores and overall score must be integers 0..100.",
                "Every feedback string must strictly match output_language.",
            ],
        )

        # Answer evaluation is part of an already-billed interview session (billable=False)
        gateway_res = await self._ai_gateway.execute(
            db,
            user_id=user.id,
            feature=AIFeature.INTERVIEW_EVALUATION,
            prompt_spec=prompt_spec,
            response_schema=AnswerEvaluationLLMOutput,
            billable=False,
        )
        ev = gateway_res.data
        now = datetime.now(UTC)

        answer_row = InterviewAnswer(
            id=uuid.uuid4(),
            session_id=session.id,
            question_id=question.id,
            answer_text=payload.answer_text.strip(),
            input_mode=payload.input_mode.value,
            score=ev.score,
            rubric_scores=ev.rubric_scores.model_dump(mode="json"),
            strengths=ev.strengths,
            improvements=ev.improvements,
            ideal_answer=ev.ideal_answer,
            model_used=gateway_res.model,
            created_at=now,
        )
        db.add(answer_row)
        session.updated_at = now
        await self._track_event(
            db,
            user.id,
            "InterviewAnswerSubmitted",
            {"session_id": str(session.id), "score": ev.score},
        )
        await db.commit()

        return InterviewAnswerResponse(
            answer_id=answer_row.id,
            question_id=question.id,
            answer_text=answer_row.answer_text,
            input_mode=AnswerInputMode(answer_row.input_mode),
            score=answer_row.score,
            rubric_scores=ev.rubric_scores,
            strengths=ev.strengths,
            improvements=ev.improvements,
            ideal_answer=ev.ideal_answer,
            model_used=answer_row.model_used,
            created_at=answer_row.created_at,
        )

    async def complete_session(
        self,
        db: AsyncSession,
        user: User,
        session_id: uuid.UUID,
    ) -> InterviewSessionDetail:
        detail = await self.get_session(db, user.id, session_id)
        answered = [q for q in detail.questions if q.answer is not None]
        if not answered:
            raise AppException(
                code="NO_ANSWERS_SUBMITTED",
                message="Please answer at least one question before completing the session.",
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )

        avg_score = round(sum(q.answer.score for q in answered if q.answer) / len(answered))
        lang = detail.language
        prompt_spec = PromptSpec(
            role="Executive Career & Interview Coach creating a targeted improvement plan.",
            context={
                "target_role": detail.target_role,
                "interview_type": detail.interview_type.value,
                "average_score": avg_score,
                "output_language": lang.value,
                "evaluated_qa": [
                    {
                        "category": q.category,
                        "score": q.answer.score if q.answer else 0,
                        "strengths": q.answer.strengths if q.answer else [],
                        "improvements": q.answer.improvements if q.answer else [],
                    }
                    for q in answered
                ],
            },
            task=(
                "Synthesize the candidate's interview performance into an actionable "
                "Improvement Plan with summary, top_strengths, priority_gaps, next_steps, "
                "and readiness_verdict."
            ),
            constraints=[
                "Ground every gap and recommendation in evaluated_qa.",
                build_language_constraint(lang, domain="interview improvement plan"),
            ],
            output_schema=ImprovementPlanLLMOutput.model_json_schema(),
            validation=[
                "next_steps must have 3 to 6 concrete practice actions.",
                "All text must strictly match output_language.",
            ],
        )

        gateway_res = await self._ai_gateway.execute(
            db,
            user_id=user.id,
            feature=AIFeature.INTERVIEW_EVALUATION,
            prompt_spec=prompt_spec,
            response_schema=ImprovementPlanLLMOutput,
            billable=False,
        )

        session = await db.scalar(
            select(InterviewSession).where(
                InterviewSession.id == session_id,
                InterviewSession.user_id == user.id,
            )
        )
        if session is not None:
            now = datetime.now(UTC)
            session.status = "completed"
            session.overall_score = avg_score
            session.improvement_plan = gateway_res.data.model_dump(mode="json")
            session.completed_at = now
            session.updated_at = now

        await self._track_event(
            db,
            user.id,
            "InterviewCompleted",
            {"session_id": str(session_id), "overall_score": avg_score},
        )
        await db.commit()
        return await self.get_session(db, user.id, session_id)

    @staticmethod
    async def _track_event(
        db: AsyncSession,
        user_id: uuid.UUID,
        event_name: str,
        metadata: dict[str, object],
    ) -> None:
        from app.modules.analytics.service import AnalyticsService

        await AnalyticsService.track_event(
            db,
            user_id=user_id,
            event_name=event_name,
            context="interview",
            metadata=metadata,
        )

    @staticmethod
    def _build_detail(
        session: InterviewSession,
        questions: list[InterviewQuestion],
        answers_by_q: dict[uuid.UUID, InterviewAnswer],
    ) -> InterviewSessionDetail:
        q_items: list[InterviewQuestionResponse] = []
        for q in questions:
            ans = answers_by_q.get(q.id)
            ans_resp: InterviewAnswerResponse | None = None
            if ans is not None:
                ans_resp = InterviewAnswerResponse(
                    answer_id=ans.id,
                    question_id=ans.question_id,
                    answer_text=ans.answer_text,
                    input_mode=AnswerInputMode(
                        ans.input_mode if ans.input_mode in ("text", "voice") else "text"
                    ),
                    score=ans.score,
                    rubric_scores=RubricBreakdown.model_validate(ans.rubric_scores),
                    strengths=list(ans.strengths or []),
                    improvements=list(ans.improvements or []),
                    ideal_answer=ans.ideal_answer,
                    model_used=ans.model_used,
                    created_at=ans.created_at,
                )
            q_items.append(
                InterviewQuestionResponse(
                    question_id=q.id,
                    order_index=q.order_index,
                    category=q.category,
                    question_text=q.question_text,
                    expected_competency=q.expected_competency,
                    sample_outline=q.sample_outline,
                    answer=ans_resp,
                )
            )

        plan = (
            ImprovementPlanLLMOutput.model_validate(session.improvement_plan)
            if session.improvement_plan
            else None
        )
        return InterviewSessionDetail(
            session_id=session.id,
            target_role=session.target_role,
            interview_type=InterviewType(session.interview_type),
            difficulty=InterviewDifficulty(session.difficulty),
            language=OutputLanguage(session.language if session.language in ("vi", "en") else "vi"),
            status=session.status,
            overall_score=session.overall_score,
            improvement_plan=plan,
            model_used=session.model_used,
            questions=q_items,
            created_at=session.created_at,
            completed_at=session.completed_at,
        )
