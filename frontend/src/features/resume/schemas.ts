import { z } from "zod";

export const scoreBreakdownSchema = z.object({
  keywords: z.number().int().min(0).max(100),
  formatting: z.number().int().min(0).max(100),
  impact: z.number().int().min(0).max(100),
  completeness: z.number().int().min(0).max(100),
});

export const recommendationItemSchema = z.object({
  priority: z.enum(["high", "medium", "low"]),
  section: z.string(),
  suggestion: z.string(),
});

export const resumeAnalysisSchema = z.object({
  analysis_id: z.string(),
  resume_id: z.string(),
  target_role: z.string().nullable().optional(),
  ats_score: z.number().int().min(0).max(100),
  score_breakdown: scoreBreakdownSchema,
  summary: z.string(),
  extracted_skills: z.array(z.string()),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  recommendations: z.array(recommendationItemSchema),
  model_used: z.string(),
  latency_ms: z.number().int(),
  created_at: z.string(),
});

export const resumeUploadResponseSchema = z.object({
  resume_id: z.string(),
  file_name: z.string(),
  file_url: z.string(),
  file_size_bytes: z.number().int(),
  mime_type: z.string(),
  parse_status: z.string(),
  extracted_char_count: z.number().int(),
  created_at: z.string(),
});

export const resumeListItemSchema = z.object({
  resume_id: z.string(),
  file_name: z.string(),
  file_url: z.string(),
  file_size_bytes: z.number().int(),
  mime_type: z.string(),
  parse_status: z.string(),
  latest_ats_score: z.number().int().nullable().optional(),
  created_at: z.string(),
});

export const resumeListResponseSchema = z.array(resumeListItemSchema);

export const resumeDetailResponseSchema = z.object({
  resume_id: z.string(),
  file_name: z.string(),
  file_url: z.string(),
  file_size_bytes: z.number().int(),
  mime_type: z.string(),
  parse_status: z.string(),
  parsed_sections: z.record(z.string()),
  created_at: z.string(),
  latest_analysis: resumeAnalysisSchema.nullable().optional(),
});

export type ResumeAnalysis = z.infer<typeof resumeAnalysisSchema>;
export type ResumeUploadResponse = z.infer<typeof resumeUploadResponseSchema>;
export type ResumeListItem = z.infer<typeof resumeListItemSchema>;
export type ResumeDetail = z.infer<typeof resumeDetailResponseSchema>;
