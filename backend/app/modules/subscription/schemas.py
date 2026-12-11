import uuid
from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field


class PaymentGateway(StrEnum):
    VNPAY = "vnpay"
    MOMO = "momo"


class SubscriptionPlan(StrEnum):
    FREE = "free"
    PREMIUM = "premium"


class BillingTier(StrEnum):
    JOB_HUNT_PASS = "job_hunt_pass"
    MONTHLY_PREMIUM = "monthly_premium"
    PROFESSIONAL = "professional"


class SubscriptionTier(StrEnum):
    FREE = "free"
    JOB_HUNT_PASS = "job_hunt_pass"
    MONTHLY_PREMIUM = "monthly_premium"
    PROFESSIONAL = "professional"


class EntitlementsSummary(BaseModel):
    unlimited_ai: bool = False
    bilingual_portfolio: bool = False
    custom_domain: bool = False
    portfolio_analytics: bool = False
    priority_ai_gateway: bool = False
    linkedin_import: bool = False
    learning_recommendations: bool = False
    salary_intelligence: bool = False
    career_analytics_full: bool = False
    leadership_voice_interview: bool = False
    executive_salary_forecast: bool = False
    executive_career_report: bool = False
    executive_intelligence: bool = False
    max_portfolios: int = 1


class AIUsageHistoryItem(BaseModel):
    id: uuid.UUID
    feature: str
    provider: str
    model: str
    latency_ms: int
    created_at: datetime


class CheckoutRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    plan: SubscriptionPlan = SubscriptionPlan.PREMIUM
    billing_tier: BillingTier = BillingTier.MONTHLY_PREMIUM
    gateway: PaymentGateway
    return_url: str | None = Field(default=None, max_length=500)


class CheckoutResponse(BaseModel):
    payment_id: uuid.UUID
    gateway: PaymentGateway
    billing_tier: BillingTier = BillingTier.MONTHLY_PREMIUM
    duration_days: int = 30
    amount: int
    currency: str = "VND"
    checkout_url: str
    sandbox_mode: bool = False
    expires_at: datetime


class DevCompletePaymentRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    payment_id: uuid.UUID
    outcome: str = Field(default="succeeded", pattern="^(succeeded|failed)$")


class PaymentHistoryItem(BaseModel):
    payment_id: uuid.UUID
    gateway: str
    billing_tier: str = "monthly_premium"
    duration_days: int = 30
    amount: int
    currency: str
    status: str
    paid_at: datetime | None = None
    created_at: datetime


class SubscriptionStatusResponse(BaseModel):
    plan: SubscriptionPlan
    billing_tier: SubscriptionTier = SubscriptionTier.FREE
    status: str
    ai_quota_limit: int | None
    ai_quota_used: int
    ai_quota_remaining: int | None
    bonus_ai_credits: int = 0
    is_quota_enforced: bool = True
    sandbox_mode: bool = False
    billing_cycle_month: str
    started_at: datetime
    expires_at: datetime | None = None
    days_remaining: int | None = None
    entitlements: EntitlementsSummary = Field(default_factory=EntitlementsSummary)
    recent_ai_usage: list[AIUsageHistoryItem] = Field(default_factory=list)
    recent_payments: list[PaymentHistoryItem] = Field(default_factory=list)


class MomoWebhookPayload(BaseModel):
    model_config = ConfigDict(extra="allow")

    partnerCode: str
    orderId: str
    requestId: str
    amount: int
    orderInfo: str = ""
    orderType: str = "momo_wallet"
    transId: str | int
    resultCode: int
    message: str = ""
    payType: str = ""
    responseTime: int
    extraData: str = ""
    signature: str


class WebhookAckResponse(BaseModel):
    received: bool
    idempotent: bool = False
    payment_status: str
