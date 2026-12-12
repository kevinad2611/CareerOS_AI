import { z } from "zod";

// ── Release 2.0: Interview Coach ───────────────────────────────────────────────
export const interviewTypeSchema = z.enum(["hr", "technical", "leadership", "voice"]);
export const interviewDifficultySchema = z.enum(["junior", "mid", "senior", "manager"]);

export const rubricBreakdownSchema = z.object({
  clarity: z.number().int(),
  technical_depth: z.number().int(),
  star_structure: z.number().int(),
  relevance: z.number().int(),
});

export const interviewAnswerSchema = z.object({
  answer_id: z.string(),
  question_id: z.string(),
  answer_text: z.string(),
  input_mode: z.enum(["text", "voice"]),
  score: z.number().int(),
  rubric_scores: rubricBreakdownSchema,
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  ideal_answer: z.string(),
  model_used: z.string(),
  created_at: z.string(),
});

export const interviewQuestionSchema = z.object({
  question_id: z.string(),
  order_index: z.number().int(),
  category: z.string(),
  question_text: z.string(),
  expected_competency: z.string(),
  sample_outline: z.string().nullable().optional(),
  answer: interviewAnswerSchema.nullable().optional(),
});

export const improvementPlanSchema = z.object({
  summary: z.string(),
  top_strengths: z.array(z.string()),
  priority_gaps: z.array(z.string()),
  next_steps: z.array(z.string()),
  readiness_verdict: z.string(),
});

export const interviewSessionSummarySchema = z.object({
  session_id: z.string(),
  target_role: z.string(),
  interview_type: interviewTypeSchema,
  difficulty: interviewDifficultySchema,
  language: z.enum(["vi", "en"]),
  status: z.string(),
  overall_score: z.number().int().nullable().optional(),
  question_count: z.number().int(),
  answered_count: z.number().int(),
  created_at: z.string(),
  completed_at: z.string().nullable().optional(),
});

export const interviewSessionDetailSchema = z.object({
  session_id: z.string(),
  target_role: z.string(),
  interview_type: interviewTypeSchema,
  difficulty: interviewDifficultySchema,
  language: z.enum(["vi", "en"]),
  status: z.string(),
  overall_score: z.number().int().nullable().optional(),
  improvement_plan: improvementPlanSchema.nullable().optional(),
  model_used: z.string(),
  questions: z.array(interviewQuestionSchema),
  created_at: z.string(),
  completed_at: z.string().nullable().optional(),
});

// ── Release 2.1: Salary Intelligence ───────────────────────────────────────────
export const seniorityLevelSchema = z.enum([
  "junior",
  "mid",
  "senior",
  "lead",
  "manager",
  "director",
]);

export const skillRoiItemSchema = z.object({
  skill_name: z.string(),
  estimated_uplift_pct: z.number().int(),
  estimated_uplift_monthly: z.number().int(),
  learning_months: z.number().int(),
  demand_score: z.number().int(),
  rationale: z.string(),
});

export const promotionForecastSchema = z.object({
  next_role: z.string(),
  estimated_months: z.number().int(),
  readiness_probability: z.number().int(),
  expected_salary_jump_pct: z.number().int(),
  key_accelerators: z.array(z.string()),
});

export const compensationTrendPointSchema = z.object({
  year: z.number().int(),
  median_monthly: z.number().int(),
  yoy_growth_pct: z.number(),
});

export const salaryReportSchema = z.object({
  report_id: z.string(),
  role_title: z.string(),
  seniority_level: seniorityLevelSchema,
  location: z.string(),
  language: z.enum(["vi", "en"]),
  currency: z.string(),
  min_monthly: z.number().int(),
  median_monthly: z.number().int(),
  p75_monthly: z.number().int(),
  max_monthly: z.number().int(),
  market_summary: z.string(),
  skill_roi: z.array(skillRoiItemSchema),
  promotion_forecast: promotionForecastSchema.nullable().optional(),
  compensation_trends: z.array(compensationTrendPointSchema),
  negotiation_tips: z.array(z.string()).default([]),
  executive_locked: z.boolean().optional().default(false),
  model_used: z.string(),
  created_at: z.string(),
});

// ── Release 2.2: Cover Letter ──────────────────────────────────────────────────
export const coverLetterToneSchema = z.enum(["professional", "executive", "concise"]);

export const coverLetterSchema = z.object({
  cover_letter_id: z.string(),
  resume_id: z.string().nullable().optional(),
  company_name: z.string(),
  job_title: z.string(),
  tone: coverLetterToneSchema,
  language: z.enum(["vi", "en"]),
  subject_line: z.string(),
  content_markdown: z.string(),
  key_highlights: z.array(z.string()),
  model_used: z.string(),
  created_at: z.string(),
});

// ── Release 2.3: LinkedIn Import ───────────────────────────────────────────────
export const linkedInImportSchema = z.object({
  import_id: z.string(),
  source_type: z.string(),
  linkedin_url: z.string().nullable().optional(),
  raw_char_count: z.number().int(),
  normalized_data: z.object({
    headline: z.string().nullable().optional(),
    location: z.string().nullable().optional(),
    summary: z.string().nullable().optional(),
    skills: z.array(z.string()),
    experiences: z.array(z.record(z.string(), z.unknown())),
    educations: z.array(z.record(z.string(), z.unknown())),
    certifications: z.array(z.record(z.string(), z.unknown())),
  }),
  diff_summary: z.object({
    new_skills: z.array(z.string()),
    existing_skills_matched: z.number().int(),
    new_experiences_count: z.number().int(),
    new_educations_count: z.number().int(),
    new_certifications_count: z.number().int(),
    will_update_headline: z.boolean(),
    will_update_bio: z.boolean(),
    will_update_location: z.boolean(),
  }),
  status: z.string(),
  synced_at: z.string().nullable().optional(),
  created_at: z.string(),
});

// ── Release 2.4: Career Analytics & Learning ───────────────────────────────────
export const goalCategorySchema = z.enum([
  "income",
  "promotion",
  "certification",
  "interview",
  "skill",
]);
export const goalStatusSchema = z.enum(["active", "completed", "paused"]);

export const careerGoalSchema = z.object({
  goal_id: z.string(),
  title: z.string(),
  category: goalCategorySchema,
  target_metric: z.string().nullable().optional(),
  target_date: z.string().nullable().optional(),
  progress_pct: z.number().int(),
  status: goalStatusSchema,
  created_at: z.string(),
  updated_at: z.string(),
});

export const analyticsOverviewSchema = z.object({
  health_score: z.number().int(),
  success_score: z.number().int().nullable().optional(),
  health_breakdown: z.object({
    resume: z.number().int(),
    skills: z.number().int(),
    certifications: z.number().int(),
    interview_readiness: z.number().int(),
    career_progress: z.number().int(),
  }),
  success_breakdown: z
    .object({
      income_growth: z.number().int(),
      promotion_readiness: z.number().int(),
      learning_achievement: z.number().int(),
      interview_success: z.number().int(),
    })
    .nullable()
    .optional(),
  monthly_growth_sessions: z.number().int(),
  monthly_series: z.array(z.object({ month: z.string(), sessions: z.number().int() })),
  alerts: z
    .array(
      z.object({
        code: z.string(),
        severity: z.string(),
        title_vi: z.string(),
        title_en: z.string(),
        description_vi: z.string(),
        description_en: z.string(),
        action_href: z.string(),
      }),
    )
    .default([]),
  goals: z.array(careerGoalSchema).default([]),
  analytics_full_locked: z.boolean().optional().default(false),
  calculated_at: z.string(),
});

export const learningItemStatusSchema = z.enum(["todo", "in_progress", "completed"]);
export const learningItemSchema = z.object({
  item_id: z.string(),
  item_type: z.enum(["course", "certification", "project"]),
  title: z.string(),
  provider: z.string(),
  target_skill: z.string(),
  difficulty: z.string(),
  estimated_hours: z.number().int(),
  url: z.string(),
  rationale: z.string(),
  status: learningItemStatusSchema,
  click_count: z.number().int(),
  completed_at: z.string().nullable().optional(),
});

export const learningPlanSchema = z.object({
  plan_id: z.string(),
  target_role: z.string(),
  language: z.enum(["vi", "en"]),
  summary: z.string(),
  model_used: z.string(),
  items: z.array(learningItemSchema),
  completed_count: z.number().int(),
  total_count: z.number().int(),
  created_at: z.string(),
});

// ── Release 2.5: Referral ──────────────────────────────────────────────────────
export const referralDashboardSchema = z.object({
  referral_code: z.string(),
  share_url: z.string(),
  total_referrals: z.number().int(),
  total_premium_days_earned: z.number().int(),
  total_bonus_credits_earned: z.number().int(),
  has_applied_referral: z.boolean(),
  reward_policy_referrer_days: z.number().int(),
  reward_policy_referrer_credits: z.number().int(),
  reward_policy_referee_credits: z.number().int(),
  history: z.array(
    z.object({
      referral_id: z.string(),
      referee_name: z.string(),
      status: z.string(),
      premium_days_earned: z.number().int(),
      bonus_credits_earned: z.number().int(),
      created_at: z.string(),
    }),
  ),
});

export const applyReferralResponseSchema = z.object({
  applied: z.boolean(),
  referral_code: z.string(),
  referee_bonus_credits: z.number().int(),
  message: z.string(),
});

export type InterviewType = z.infer<typeof interviewTypeSchema>;
export type InterviewDifficulty = z.infer<typeof interviewDifficultySchema>;
export type InterviewSessionSummary = z.infer<typeof interviewSessionSummarySchema>;
export type InterviewSessionDetail = z.infer<typeof interviewSessionDetailSchema>;
export type InterviewAnswer = z.infer<typeof interviewAnswerSchema>;
export type SeniorityLevel = z.infer<typeof seniorityLevelSchema>;
export type SalaryReport = z.infer<typeof salaryReportSchema>;
export type CoverLetterTone = z.infer<typeof coverLetterToneSchema>;
export type CoverLetter = z.infer<typeof coverLetterSchema>;
export type LinkedInImport = z.infer<typeof linkedInImportSchema>;
export type GoalCategory = z.infer<typeof goalCategorySchema>;
export type GoalStatus = z.infer<typeof goalStatusSchema>;
export type CareerGoal = z.infer<typeof careerGoalSchema>;
export type AnalyticsOverview = z.infer<typeof analyticsOverviewSchema>;
export type LearningItemStatus = z.infer<typeof learningItemStatusSchema>;
export type LearningPlan = z.infer<typeof learningPlanSchema>;
export type ReferralDashboard = z.infer<typeof referralDashboardSchema>;
export type ApplyReferralResponse = z.infer<typeof applyReferralResponseSchema>;
