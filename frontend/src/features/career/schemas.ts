import { z } from "zod";

export const quarterSchema = z.enum(["Q1", "Q2", "Q3", "Q4"]);
export const prioritySchema = z.enum(["high", "medium", "low"]);

export const roadmapMilestoneSchema = z.object({
  month: z.number().int().min(1).max(12),
  quarter: quarterSchema,
  title: z.string(),
  action: z.string(),
  deliverable: z.string(),
  completed: z.boolean(),
});

export const certificationSuggestionSchema = z.object({
  name: z.string(),
  issuer: z.string(),
  target_quarter: quarterSchema.nullable().optional(),
  priority: prioritySchema,
  reason: z.string(),
});

export const careerRoadmapResponseSchema = z.object({
  roadmap_id: z.string(),
  current_role: z.string(),
  target_role: z.string(),
  duration_months: z.number().int(),
  roadmap: z.array(roadmapMilestoneSchema),
  certification_suggestions: z.array(certificationSuggestionSchema),
  model_used: z.string(),
  created_at: z.string(),
});

export const missingSkillItemSchema = z.object({
  skill: z.string(),
  current_level: z.string(),
  required_level: z.string(),
  priority: prioritySchema,
  recommended_action: z.string(),
});

export const skillGapResponseSchema = z.object({
  skill_gap_id: z.string(),
  current_role: z.string(),
  target_role: z.string(),
  readiness_score: z.number().int().min(0).max(100),
  matched_skills: z.array(z.string()),
  missing_skills: z.array(missingSkillItemSchema),
  certification_suggestions: z.array(certificationSuggestionSchema),
  model_used: z.string(),
  created_at: z.string(),
});

export const careerStateResponseSchema = z.object({
  latest_roadmap: careerRoadmapResponseSchema.nullable().optional(),
  latest_skill_gap: skillGapResponseSchema.nullable().optional(),
});

export const careerInputFormSchema = z.object({
  current_role: z.string().trim().min(2, "Vui lòng nhập vị trí hiện tại.").max(120),
  target_role: z.string().trim().min(2, "Vui lòng nhập vị trí mục tiêu.").max(120),
});

export const deliverableDraftSectionSchema = z.object({
  heading: z.string(),
  content: z.string(),
});

export const deliverableDraftResponseSchema = z.object({
  roadmap_id: z.string(),
  milestone_index: z.number().int(),
  month: z.number().int(),
  quarter: quarterSchema,
  milestone_title: z.string(),
  deliverable_name: z.string(),
  document_title: z.string(),
  executive_summary: z.string(),
  sections: z.array(deliverableDraftSectionSchema),
  action_checklist: z.array(z.string()),
  markdown_content: z.string(),
  language: z.enum(["vi", "en"]),
  model_used: z.string(),
  latency_ms: z.number().int(),
});

export type RoadmapMilestone = z.infer<typeof roadmapMilestoneSchema>;
export type CertificationSuggestion = z.infer<typeof certificationSuggestionSchema>;
export type CareerRoadmap = z.infer<typeof careerRoadmapResponseSchema>;
export type SkillGapAnalysis = z.infer<typeof skillGapResponseSchema>;
export type CareerState = z.infer<typeof careerStateResponseSchema>;
export type DeliverableDraftResponse = z.infer<typeof deliverableDraftResponseSchema>;
