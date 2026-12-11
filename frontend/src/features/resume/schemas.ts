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

export const generatedCvSkillGroupSchema = z.object({
  category: z.string(),
  skills: z.array(z.string()),
});

export const verifiedCvExperienceSchema = z.object({
  position: z.string(),
  company: z.string(),
  start_date: z.string(),
  end_date: z.string().nullable().optional(),
  is_current: z.boolean(),
  bullets: z.array(z.string()),
});

export const verifiedCvEducationSchema = z.object({
  degree: z.string(),
  field_of_study: z.string().nullable().optional(),
  institution: z.string(),
  start_year: z.number().int().nullable().optional(),
  end_year: z.number().int().nullable().optional(),
});

export const verifiedCvCertificationSchema = z.object({
  name: z.string(),
  issuer: z.string(),
  issue_date: z.string().nullable().optional(),
  expiry_date: z.string().nullable().optional(),
  credential_url: z.string().nullable().optional(),
});

export const generatedCvDocumentSchema = z.object({
  full_name: z.string(),
  email: z.string(),
  headline: z.string(),
  location: z.string().nullable().optional(),
  linkedin_url: z.string().nullable().optional(),
  github_url: z.string().nullable().optional(),
  taxonomy_path: z.string().nullable().optional(),
  language: z.enum(["vi", "en"]),
  professional_summary: z.string(),
  skill_groups: z.array(generatedCvSkillGroupSchema),
  experiences: z.array(verifiedCvExperienceSchema),
  educations: z.array(verifiedCvEducationSchema),
  certifications: z.array(verifiedCvCertificationSchema),
});

export const atsComplianceItemSchema = z.object({
  key: z.string(),
  passed: z.boolean(),
  detail: z.string(),
});

export const groundingReportSchema = z.object({
  strict_grounding_passed: z.boolean(),
  verified_facts_count: z.number().int(),
  filtered_unverified_skills: z.array(z.string()),
  unverified_numbers_detected: z.array(z.string()),
  omitted_empty_sections: z.array(z.string()),
  language_purity_passed: z.boolean().optional().default(true),
  repaired_mixed_language_fields: z.array(z.string()).optional().default([]),
});

export const resumeGenerateFromProfileSchema = z.object({
  resume_id: z.string(),
  file_name: z.string(),
  pdf_url: z.string(),
  docx_url: z.string(),
  language: z.enum(["vi", "en"]),
  include_avatar: z.boolean(),
  cv_document: generatedCvDocumentSchema,
  ats_checklist: z.array(atsComplianceItemSchema),
  grounding_report: groundingReportSchema,
  model_used: z.string(),
  latency_ms: z.number().int(),
  created_at: z.string(),
});

export const jdRewriteSuggestionSchema = z.object({
  section: z.string(),
  current_excerpt: z.string(),
  suggested_rewrite: z.string(),
  reason: z.string(),
});

export const resumeJdMatchSchema = z.object({
  resume_id: z.string(),
  file_name: z.string(),
  job_title: z.string().nullable().optional(),
  match_score: z.number().int().min(0).max(100),
  summary: z.string(),
  matched_keywords: z.array(z.string()),
  missing_keywords: z.array(z.string()),
  rewrite_suggestions: z.array(jdRewriteSuggestionSchema),
  language: z.enum(["vi", "en"]),
  model_used: z.string(),
  latency_ms: z.number().int(),
});

export type ResumeAnalysis = z.infer<typeof resumeAnalysisSchema>;
export type ResumeUploadResponse = z.infer<typeof resumeUploadResponseSchema>;
export type ResumeListItem = z.infer<typeof resumeListItemSchema>;
export type ResumeDetail = z.infer<typeof resumeDetailResponseSchema>;
export type GeneratedCvDocument = z.infer<typeof generatedCvDocumentSchema>;
export type ResumeGenerateFromProfileResponse = z.infer<typeof resumeGenerateFromProfileSchema>;
export type ResumeJDMatchResponse = z.infer<typeof resumeJdMatchSchema>;
