import { apiRequest } from "@/lib/api-client";
import {
  checkoutResponseSchema,
  subscriptionStatusSchema,
  webhookAckSchema,
  type BillingTier,
  type CheckoutResponse,
  type PaymentGateway,
  type SubscriptionStatus,
  type WebhookAck,
} from "./schemas";

export async function fetchSubscriptionStatus(): Promise<SubscriptionStatus> {
  const res = await apiRequest("/subscription/status", {
    method: "GET",
    schema: subscriptionStatusSchema,
  });
  return res.data;
}

export async function createCheckoutSession(payload: {
  gateway: PaymentGateway;
  billing_tier?: BillingTier;
  return_url?: string;
}): Promise<CheckoutResponse> {
  const res = await apiRequest("/subscription/checkout", {
    method: "POST",
    body: {
      plan: "premium",
      billing_tier: payload.billing_tier ?? "monthly_premium",
      gateway: payload.gateway,
      return_url: payload.return_url,
    },
    schema: checkoutResponseSchema,
  });
  return res.data;
}

export async function devCompletePaymentRequest(payload: {
  payment_id: string;
  outcome: "succeeded" | "failed";
}): Promise<WebhookAck> {
  const res = await apiRequest("/subscription/dev/complete-payment", {
    method: "POST",
    body: payload,
    schema: webhookAckSchema,
  });
  return res.data;
}
