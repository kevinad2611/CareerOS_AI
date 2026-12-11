import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class NormalizedLinkedInExperience(BaseModel):
    company: str = Field(..., min_length=1, max_length=180)
    position: str = Field(..., min_length=1, max_length=180)
    start_date: str = Field(..., min_length=4, max_length=20)
    end_date: str | None = Field(default=None, max_length=20)
    is_current: bool = False
    description: str | None = Field(default=None, max_length=2000)


class NormalizedLinkedInEducation(BaseModel):
    institution: str = Field(..., min_length=2, max_length=180)
    degree: str = Field(..., min_length=2, max_length=160)
    field_of_study: str | None = Field(default=None, max_length=160)
    start_year: int | None = None
    end_year: int | None = None


class NormalizedLinkedInCert(BaseModel):
    name: str = Field(..., min_length=2, max_length=180)
    issuer: str = Field(..., min_length=1, max_length=180)
    issue_date: str | None = Field(default=None, max_length=20)


class NormalizedLinkedInProfileLLMOutput(BaseModel):
    headline: str | None = Field(default=None, max_length=200)
    location: str | None = Field(default=None, max_length=150)
    summary: str | None = Field(default=None, max_length=2500)
    skills: list[str] = Field(default_factory=list, max_length=40)
    experiences: list[NormalizedLinkedInExperience] = Field(default_factory=list, max_length=15)
    educations: list[NormalizedLinkedInEducation] = Field(default_factory=list, max_length=8)
    certifications: list[NormalizedLinkedInCert] = Field(default_factory=list, max_length=15)


class LinkedInTextImportRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    linkedin_url: str | None = Field(default=None, max_length=500)
    profile_text: str = Field(..., min_length=50, max_length=30000)


class LinkedInDiffSummary(BaseModel):
    new_skills: list[str] = Field(default_factory=list)
    existing_skills_matched: int = 0
    new_experiences_count: int = 0
    new_educations_count: int = 0
    new_certifications_count: int = 0
    will_update_headline: bool = False
    will_update_bio: bool = False
    will_update_location: bool = False


class LinkedInSyncRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    sync_profile_fields: bool = True
    sync_experiences: bool = True
    sync_educations: bool = True
    sync_skills: bool = True
    sync_certifications: bool = True


class LinkedInImportResponse(BaseModel):
    import_id: uuid.UUID
    source_type: str
    linkedin_url: str | None = None
    raw_char_count: int
    normalized_data: NormalizedLinkedInProfileLLMOutput
    diff_summary: LinkedInDiffSummary
    status: str
    synced_at: datetime | None = None
    created_at: datetime
