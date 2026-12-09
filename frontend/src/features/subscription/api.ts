import { apiRequest } from "@/lib/api-client";
import {
  checkoutResponseSchema,
  subscriptionStatusSchema,
  type CheckoutResponse,
  type PaymentGateway,
  type SubscriptionStatus,
} from "./schemas";

export async function fetchSubscriptionStatus(): Promise<SubscriptionStatus> {
  const res = await apiRequest("/subscription/status", {
    method: "GET",
    schema: subscriptionStatusSchema,
  });
  return res.data;
}

export async function createCheckoutSession(input: {
  gateway: PaymentGateway;
  return_url?: string;
}): Promise<CheckoutResponse> {
  const res = await apiRequest("/subscription/checkout", {
    method: "POST",
    body: {
      plan: "premium",
      gateway: input.gateway,
      return_url: input.return_url,
    },
    schema: checkoutResponseSchema,
  });
  return res.data;
}
