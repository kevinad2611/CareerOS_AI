import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ReferralHistoryItem(BaseModel):
    referral_id: uuid.UUID
    referee_name: str
    status: str
    premium_days_earned: int
    bonus_credits_earned: int
    created_at: datetime


class ReferralDashboardResponse(BaseModel):
    referral_code: str
    share_url: str
    total_referrals: int
    total_premium_days_earned: int
    total_bonus_credits_earned: int
    has_applied_referral: bool
    reward_policy_referrer_days: int = 7
    reward_policy_referrer_credits: int = 5
    reward_policy_referee_credits: int = 3
    history: list[ReferralHistoryItem] = Field(default_factory=list)


class ApplyReferralCodeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    referral_code: str = Field(..., min_length=4, max_length=32)


class ApplyReferralResponse(BaseModel):
    applied: bool
    referral_code: str
    referee_bonus_credits: int
    message: str
