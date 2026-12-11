import { z } from "zod";

export const paymentGatewaySchema = z.enum(["vnpay", "momo"]);
export const subscriptionPlanSchema = z.enum(["free", "premium"]);
export const billingTierSchema = z.enum(["job_hunt_pass", "monthly_premium", "professional"]);
export const subscriptionTierSchema = z.enum([
  "free",
  "job_hunt_pass",
  "monthly_premium",
  "professional",
]);

export const entitlementsSummarySchema = z.object({
  unlimited_ai: z.boolean().default(false),
  bilingual_portfolio: z.boolean().default(false),
  custom_domain: z.boolean().default(false),
  portfolio_analytics: z.boolean().default(false),
  priority_ai_gateway: z.boolean().default(false),
  linkedin_import: z.boolean().default(false),
  learning_recommendations: z.boolean().default(false),
  salary_intelligence: z.boolean().default(false),
  career_analytics_full: z.boolean().default(false),
  leadership_voice_interview: z.boolean().default(false),
  executive_salary_forecast: z.boolean().default(false),
  executive_career_report: z.boolean().default(false),
  executive_intelligence: z.boolean().default(false),
  max_portfolios: z.number().int().default(1),
});

export const aiUsageHistoryItemSchema = z.object({
  id: z.string(),
  feature: z.string(),
  provider: z.string(),
  model: z.string(),
  latency_ms: z.number().int(),
  created_at: z.string(),
});

export const paymentHistoryItemSchema = z.object({
  payment_id: z.string(),
  gateway: z.string(),
  billing_tier: z.string().optional().default("monthly_premium"),
  duration_days: z.number().int().optional().default(30),
  amount: z.number().int(),
  currency: z.string(),
  status: z.string(),
  paid_at: z.string().nullable().optional(),
  created_at: z.string(),
});

export const subscriptionStatusSchema = z.object({
  plan: subscriptionPlanSchema,
  billing_tier: subscriptionTierSchema.optional().default("free"),
  status: z.string(),
  ai_quota_limit: z.number().int().nullable(),
  ai_quota_used: z.number().int(),
  ai_quota_remaining: z.number().int().nullable(),
  bonus_ai_credits: z.number().int().optional().default(0),
  is_quota_enforced: z.boolean().optional().default(true),
  sandbox_mode: z.boolean().optional().default(false),
  billing_cycle_month: z.string(),
  started_at: z.string(),
  expires_at: z.string().nullable().optional(),
  days_remaining: z.number().int().nullable().optional(),
  entitlements: entitlementsSummarySchema.optional().default({
    unlimited_ai: false,
    bilingual_portfolio: false,
    custom_domain: false,
    portfolio_analytics: false,
    priority_ai_gateway: false,
    linkedin_import: false,
    learning_recommendations: false,
    salary_intelligence: false,
    career_analytics_full: false,
    leadership_voice_interview: false,
    executive_salary_forecast: false,
    executive_career_report: false,
    executive_intelligence: false,
    max_portfolios: 1,
  }),
  recent_ai_usage: z.array(aiUsageHistoryItemSchema).optional().default([]),
  recent_payments: z.array(paymentHistoryItemSchema),
});

export const checkoutResponseSchema = z.object({
  payment_id: z.string(),
  gateway: paymentGatewaySchema,
  billing_tier: billingTierSchema.optional(),
  duration_days: z.number().int().optional(),
  amount: z.number().int(),
  currency: z.string(),
  checkout_url: z.string().url(),
  sandbox_mode: z.boolean().optional().default(false),
  expires_at: z.string(),
});

export const webhookAckSchema = z.object({
  received: z.boolean(),
  idempotent: z.boolean().optional().default(false),
  payment_status: z.string(),
});

export type PaymentGateway = z.infer<typeof paymentGatewaySchema>;
export type BillingTier = z.infer<typeof billingTierSchema>;
export type SubscriptionTier = z.infer<typeof subscriptionTierSchema>;
export type EntitlementsSummary = z.infer<typeof entitlementsSummarySchema>;
export type AIUsageHistoryItem = z.infer<typeof aiUsageHistoryItemSchema>;
export type SubscriptionStatus = z.infer<typeof subscriptionStatusSchema>;
export type CheckoutResponse = z.infer<typeof checkoutResponseSchema>;
export type WebhookAck = z.infer<typeof webhookAckSchema>;
