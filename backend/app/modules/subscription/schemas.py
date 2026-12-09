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


class CheckoutRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    plan: SubscriptionPlan = SubscriptionPlan.PREMIUM
    gateway: PaymentGateway
    return_url: str | None = Field(default=None, max_length=500)


class CheckoutResponse(BaseModel):
    payment_id: uuid.UUID
    gateway: PaymentGateway
    amount: int
    currency: str = "VND"
    checkout_url: str
    expires_at: datetime


class PaymentHistoryItem(BaseModel):
    payment_id: uuid.UUID
    gateway: str
    amount: int
    currency: str
    status: str
    paid_at: datetime | None = None
    created_at: datetime


class SubscriptionStatusResponse(BaseModel):
    plan: SubscriptionPlan
    status: str
    ai_quota_limit: int | None
    ai_quota_used: int
    ai_quota_remaining: int | None
    billing_cycle_month: str
    started_at: datetime
    expires_at: datetime | None = None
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
