import { z } from "zod";

export const paymentGatewaySchema = z.enum(["vnpay", "momo"]);
export const subscriptionPlanSchema = z.enum(["free", "premium"]);

export const paymentHistoryItemSchema = z.object({
  payment_id: z.string(),
  gateway: z.string(),
  amount: z.number().int(),
  currency: z.string(),
  status: z.string(),
  paid_at: z.string().nullable().optional(),
  created_at: z.string(),
});

export const subscriptionStatusSchema = z.object({
  plan: subscriptionPlanSchema,
  status: z.string(),
  ai_quota_limit: z.number().int().nullable(),
  ai_quota_used: z.number().int(),
  ai_quota_remaining: z.number().int().nullable(),
  billing_cycle_month: z.string(),
  started_at: z.string(),
  expires_at: z.string().nullable().optional(),
  recent_payments: z.array(paymentHistoryItemSchema),
});

export const checkoutResponseSchema = z.object({
  payment_id: z.string(),
  gateway: paymentGatewaySchema,
  amount: z.number().int(),
  currency: z.string(),
  checkout_url: z.string().url(),
  expires_at: z.string(),
});

export type PaymentGateway = z.infer<typeof paymentGatewaySchema>;
export type SubscriptionStatus = z.infer<typeof subscriptionStatusSchema>;
export type CheckoutResponse = z.infer<typeof checkoutResponseSchema>;
