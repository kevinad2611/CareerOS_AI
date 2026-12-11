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
  const data = await apiRequest<unknown>("/subscription/status", { method: "GET" });
  return subscriptionStatusSchema.parse(data);
}

export async function createCheckoutSession(payload: {
  gateway: PaymentGateway;
  billing_tier?: BillingTier;
  return_url?: string;
}): Promise<CheckoutResponse> {
  const data = await apiRequest<unknown>("/subscription/checkout", {
    method: "POST",
    body: JSON.stringify({
      plan: "premium",
      billing_tier: payload.billing_tier ?? "monthly_premium",
      gateway: payload.gateway,
      return_url: payload.return_url,
    }),
  });
  return checkoutResponseSchema.parse(data);
}

export async function devCompletePaymentRequest(payload: {
  payment_id: string;
  outcome: "succeeded" | "failed";
}): Promise<WebhookAck> {
  const data = await apiRequest<unknown>("/subscription/dev/complete-payment", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return webhookAckSchema.parse(data);
}
