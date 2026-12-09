import uuid
from decimal import Decimal

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.audit.service import AuditService
from app.modules.auth.models import User
from app.modules.auth.schemas import UserClass
from app.modules.profile.models import (
    Certification,
    Education,
    Experience,
    Skill,
    UserProfile,
    UserSkill,
)
from app.modules.profile.schemas import (
    CertificationItem,
    EducationItem,
    ExperienceItem,
    ProfileResponse,
    ProfileUpdateRequest,
    SkillItem,
    SkillProficiency,
)


class ProfileService:
    """Public service interface for SF-02 User Profile module."""

    @staticmethod
    async def initialize_empty_profile(
        db: AsyncSession,
        user_id: uuid.UUID,
    ) -> UserProfile:
        existing = await db.scalar(select(UserProfile).where(UserProfile.user_id == user_id))
        if existing is not None:
            return existing

        profile = UserProfile(id=uuid.uuid4(), user_id=user_id, completeness_score=10)
        db.add(profile)
        await db.flush()
        return profile

    @staticmethod
    def calculate_completeness_score(
        *,
        full_name: str,
        title: str | None,
        current_role: str | None,
        target_role: str | None,
        bio: str | None,
        experiences_count: int,
        educations_count: int,
        skills_count: int,
        certifications_count: int,
    ) -> int:
        score = 0
        if full_name.strip():
            score += 10
        if title and title.strip():
            score += 5
        if current_role and current_role.strip():
            score += 5
        if target_role and target_role.strip():
            score += 5
        if bio and bio.strip():
            score += 5
        if experiences_count > 0:
            score += 25
        if educations_count > 0:
            score += 15
        if skills_count > 0:
            score += 20
        if certifications_count > 0:
            score += 10
        return min(score, 100)

    @classmethod
    async def get_full_profile(cls, db: AsyncSession, user: User) -> ProfileResponse:
        profile = await cls.initialize_empty_profile(db, user.id)

        exp_rows = (
            await db.scalars(
                select(Experience)
                .where(Experience.user_id == user.id)
                .order_by(Experience.start_date.desc(), Experience.sort_order.asc())
            )
        ).all()

        edu_rows = (
            await db.scalars(
                select(Education)
                .where(Education.user_id == user.id)
                .order_by(Education.end_year.desc().nullsfirst())
            )
        ).all()

        cert_rows = (
            await db.scalars(
                select(Certification)
                .where(Certification.user_id == user.id)
                .order_by(Certification.issue_date.desc().nullslast())
            )
        ).all()

        skill_rows = (
            await db.execute(
                select(
                    Skill.name,
                    Skill.category,
                    UserSkill.proficiency,
                    UserSkill.years_of_experience,
                )
                .join(UserSkill, UserSkill.skill_id == Skill.id)
                .where(UserSkill.user_id == user.id)
                .order_by(Skill.name.asc())
            )
        ).all()

        experiences = [
            ExperienceItem(
                id=row.id,
                company=row.company,
                position=row.position,
                start_date=row.start_date,
                end_date=row.end_date,
                is_current=row.is_current,
                description=row.description,
            )
            for row in exp_rows
        ]
        educations = [
            EducationItem(
                id=row.id,
                institution=row.institution,
                degree=row.degree,
                field_of_study=row.field_of_study,
                start_year=row.start_year,
                end_year=row.end_year,
            )
            for row in edu_rows
        ]
        certifications = [
            CertificationItem(
                id=row.id,
                name=row.name,
                issuer=row.issuer,
                issue_date=row.issue_date,
                expiry_date=row.expiry_date,
                credential_url=row.credential_url,
            )
            for row in cert_rows
        ]
        skills = [
            SkillItem(
                name=row.name,
                category=row.category,
                proficiency=SkillProficiency(row.proficiency),
                years_of_experience=Decimal(str(row.years_of_experience)),
            )
            for row in skill_rows
        ]

        return ProfileResponse(
            full_name=user.full_name,
            title=profile.title,
            user_class=UserClass(user.user_class),
            current_role=profile.current_role,
            target_role=profile.target_role,
            location=profile.location,
            bio=profile.bio,
            linkedin_url=profile.linkedin_url,
            github_url=profile.github_url,
            experiences=experiences,
            educations=educations,
            skills=skills,
            certifications=certifications,
            completeness_score=profile.completeness_score,
        )

    @classmethod
    async def update_full_profile(
        cls,
        db: AsyncSession,
        user: User,
        payload: ProfileUpdateRequest,
        *,
        ip_address: str | None = None,
        user_agent: str | None = None,
    ) -> ProfileResponse:
        from app.modules.auth.service import AuthService

        await AuthService.update_user_identity(
            db,
            user=user,
            full_name=payload.full_name,
            user_class=payload.user_class,
        )

        profile = await cls.initialize_empty_profile(db, user.id)
        profile.title = payload.title
        profile.current_role = payload.current_role
        profile.target_role = payload.target_role
        profile.location = payload.location
        profile.bio = payload.bio
        profile.linkedin_url = payload.linkedin_url
        profile.github_url = payload.github_url

        # Replace experiences, educations, certifications atomically for current user
        await db.execute(delete(Experience).where(Experience.user_id == user.id))
        saved_experiences: list[ExperienceItem] = []
        for idx, exp in enumerate(payload.experiences):
            exp_id = exp.id or uuid.uuid4()
            db.add(
                Experience(
                    id=exp_id,
                    user_id=user.id,
                    company=exp.company,
                    position=exp.position,
                    start_date=exp.start_date,
                    end_date=exp.end_date,
                    is_current=exp.is_current,
                    description=exp.description,
                    sort_order=idx,
                )
            )
            saved_experiences.append(exp.model_copy(update={"id": exp_id}))

        await db.execute(delete(Education).where(Education.user_id == user.id))
        saved_educations: list[EducationItem] = []
        for edu in payload.educations:
            edu_id = edu.id or uuid.uuid4()
            db.add(
                Education(
                    id=edu_id,
                    user_id=user.id,
                    institution=edu.institution,
                    degree=edu.degree,
                    field_of_study=edu.field_of_study,
                    start_year=edu.start_year,
                    end_year=edu.end_year,
                )
            )
            saved_educations.append(edu.model_copy(update={"id": edu_id}))

        await db.execute(delete(Certification).where(Certification.user_id == user.id))
        saved_certifications: list[CertificationItem] = []
        for cert in payload.certifications:
            cert_id = cert.id or uuid.uuid4()
            db.add(
                Certification(
                    id=cert_id,
                    user_id=user.id,
                    name=cert.name,
                    issuer=cert.issuer,
                    issue_date=cert.issue_date,
                    expiry_date=cert.expiry_date,
                    credential_url=cert.credential_url,
                )
            )
            saved_certifications.append(cert.model_copy(update={"id": cert_id}))

        # Deduplicate skills by normalized name and upsert into skills + user_skills
        await db.execute(delete(UserSkill).where(UserSkill.user_id == user.id))
        deduped_skills: dict[str, SkillItem] = {}
        for skill_item in payload.skills:
            norm = skill_item.name.strip().lower()
            deduped_skills[norm] = skill_item

        saved_skills: list[SkillItem] = []
        for norm, skill_item in deduped_skills.items():
            skill_record = await db.scalar(select(Skill).where(Skill.normalized_name == norm))
            if skill_record is None:
                skill_record = Skill(
                    id=uuid.uuid4(),
                    name=skill_item.name,
                    normalized_name=norm,
                    category=skill_item.category,
                )
                db.add(skill_record)
                await db.flush()

            db.add(
                UserSkill(
                    id=uuid.uuid4(),
                    user_id=user.id,
                    skill_id=skill_record.id,
                    proficiency=skill_item.proficiency.value,
                    years_of_experience=skill_item.years_of_experience,
                )
            )
            saved_skills.append(skill_item)

        profile.completeness_score = cls.calculate_completeness_score(
            full_name=payload.full_name,
            title=payload.title,
            current_role=payload.current_role,
            target_role=payload.target_role,
            bio=payload.bio,
            experiences_count=len(saved_experiences),
            educations_count=len(saved_educations),
            skills_count=len(saved_skills),
            certifications_count=len(saved_certifications),
        )

        await AuditService.log_event(
            db,
            action="profile.updated",
            resource_type="user_profile",
            user_id=user.id,
            resource_id=profile.id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={
                "completeness_score": profile.completeness_score,
                "skills_count": len(saved_skills),
            },
        )
        await db.commit()

        return ProfileResponse(
            full_name=user.full_name,
            title=profile.title,
            user_class=UserClass(user.user_class),
            current_role=profile.current_role,
            target_role=profile.target_role,
            location=profile.location,
            bio=profile.bio,
            linkedin_url=profile.linkedin_url,
            github_url=profile.github_url,
            experiences=saved_experiences,
            educations=saved_educations,
            skills=saved_skills,
            certifications=saved_certifications,
            completeness_score=profile.completeness_score,
        )
