import { z } from "zod";
import { apiRequest } from "@/lib/api-client";
import type { Locale } from "@/lib/i18n";
import {
  analyticsOverviewSchema,
  applyReferralResponseSchema,
  careerGoalSchema,
  coverLetterSchema,
  interviewAnswerSchema,
  interviewSessionDetailSchema,
  interviewSessionSummarySchema,
  learningItemSchema,
  learningPlanSchema,
  linkedInImportSchema,
  referralDashboardSchema,
  salaryReportSchema,
  type AnalyticsOverview,
  type ApplyReferralResponse,
  type CareerGoal,
  type CoverLetter,
  type CoverLetterTone,
  type GoalCategory,
  type GoalStatus,
  type InterviewAnswer,
  type InterviewDifficulty,
  type InterviewSessionDetail,
  type InterviewSessionSummary,
  type InterviewType,
  type LearningItemStatus,
  type LearningPlan,
  type LinkedInImport,
  type ReferralDashboard,
  type SalaryReport,
  type SeniorityLevel,
} from "./schemas";

// ── Interview Coach ────────────────────────────────────────────────────────────
export async function listInterviewSessions(): Promise<InterviewSessionSummary[]> {
  const res = await apiRequest("/interview/sessions", {
    method: "GET",
    schema: z.array(interviewSessionSummarySchema),
  });
  return res.data;
}

export async function getInterviewSession(sessionId: string): Promise<InterviewSessionDetail> {
  const res = await apiRequest(`/interview/sessions/${sessionId}`, {
    method: "GET",
    schema: interviewSessionDetailSchema,
  });
  return res.data;
}

export async function createInterviewSession(payload: {
  target_role: string;
  interview_type: InterviewType;
  difficulty: InterviewDifficulty;
  question_count: number;
  language: Locale;
}): Promise<InterviewSessionDetail> {
  const res = await apiRequest("/interview/sessions", {
    method: "POST",
    body: payload,
    schema: interviewSessionDetailSchema,
  });
  return res.data;
}

export async function submitInterviewAnswer(payload: {
  sessionId: string;
  question_id: string;
  answer_text: string;
  input_mode: "text" | "voice";
}): Promise<InterviewAnswer> {
  const res = await apiRequest(`/interview/sessions/${payload.sessionId}/answers`, {
    method: "POST",
    body: {
      question_id: payload.question_id,
      answer_text: payload.answer_text,
      input_mode: payload.input_mode,
    },
    schema: interviewAnswerSchema,
  });
  return res.data;
}

export async function completeInterviewSession(sessionId: string): Promise<InterviewSessionDetail> {
  const res = await apiRequest(`/interview/sessions/${sessionId}/complete`, {
    method: "POST",
    body: {},
    schema: interviewSessionDetailSchema,
  });
  return res.data;
}

// ── Salary Intelligence ────────────────────────────────────────────────────────
export async function listSalaryReports(): Promise<SalaryReport[]> {
  const res = await apiRequest("/salary/reports", {
    method: "GET",
    schema: z.array(salaryReportSchema),
  });
  return res.data;
}

export async function analyzeSalaryRequest(payload: {
  role_title: string;
  seniority_level: SeniorityLevel;
  location: string;
  current_salary_monthly?: number;
  language: Locale;
}): Promise<SalaryReport> {
  const res = await apiRequest("/salary/analyze", {
    method: "POST",
    body: payload,
    schema: salaryReportSchema,
  });
  return res.data;
}

// ── AI Cover Letter ────────────────────────────────────────────────────────────
export async function listCoverLetters(): Promise<CoverLetter[]> {
  const res = await apiRequest("/resume/cover-letters", {
    method: "GET",
    schema: z.array(coverLetterSchema),
  });
  return res.data;
}

export async function generateCoverLetterRequest(payload: {
  company_name: string;
  job_title: string;
  job_description: string;
  resume_id?: string | null;
  tone: CoverLetterTone;
  language: Locale;
}): Promise<CoverLetter> {
  const res = await apiRequest("/resume/cover-letter", {
    method: "POST",
    body: {
      ...payload,
      resume_id: payload.resume_id || undefined,
    },
    schema: coverLetterSchema,
  });
  return res.data;
}

// ── LinkedIn Import ────────────────────────────────────────────────────────────
export async function listLinkedInImports(): Promise<LinkedInImport[]> {
  const res = await apiRequest("/linkedin/imports", {
    method: "GET",
    schema: z.array(linkedInImportSchema),
  });
  return res.data;
}

export async function importLinkedInTextRequest(payload: {
  linkedin_url?: string;
  profile_text: string;
}): Promise<LinkedInImport> {
  const res = await apiRequest("/linkedin/import-text", {
    method: "POST",
    body: {
      linkedin_url: payload.linkedin_url?.trim() || undefined,
      profile_text: payload.profile_text,
    },
    schema: linkedInImportSchema,
  });
  return res.data;
}

export async function importLinkedInPdfRequest(payload: {
  file: File;
  linkedin_url?: string;
}): Promise<LinkedInImport> {
  const form = new FormData();
  form.append("file", payload.file);
  if (payload.linkedin_url?.trim()) {
    form.append("linkedin_url", payload.linkedin_url.trim());
  }
  const res = await apiRequest("/linkedin/import-pdf", {
    method: "POST",
    body: form,
    schema: linkedInImportSchema,
  });
  return res.data;
}

export async function syncLinkedInImportRequest(payload: {
  importId: string;
  sync_profile_fields: boolean;
  sync_experiences: boolean;
  sync_educations: boolean;
  sync_skills: boolean;
  sync_certifications: boolean;
}): Promise<LinkedInImport> {
  const res = await apiRequest(`/linkedin/sync/${payload.importId}`, {
    method: "POST",
    body: {
      sync_profile_fields: payload.sync_profile_fields,
      sync_experiences: payload.sync_experiences,
      sync_educations: payload.sync_educations,
      sync_skills: payload.sync_skills,
      sync_certifications: payload.sync_certifications,
    },
    schema: linkedInImportSchema,
  });
  return res.data;
}

// ── Career Analytics ───────────────────────────────────────────────────────────
export async function fetchAnalyticsOverview(): Promise<AnalyticsOverview> {
  const res = await apiRequest("/analytics/overview", {
    method: "GET",
    schema: analyticsOverviewSchema,
  });
  return res.data;
}

export async function createCareerGoalRequest(payload: {
  title: string;
  category: GoalCategory;
  target_metric?: string;
  target_date?: string;
  progress_pct?: number;
}): Promise<CareerGoal> {
  const res = await apiRequest("/analytics/goals", {
    method: "POST",
    body: {
      ...payload,
      target_metric: payload.target_metric?.trim() || undefined,
      target_date: payload.target_date?.trim() || undefined,
    },
    schema: careerGoalSchema,
  });
  return res.data;
}

export async function updateCareerGoalRequest(payload: {
  goalId: string;
  progress_pct?: number;
  status?: GoalStatus;
}): Promise<CareerGoal> {
  const res = await apiRequest(`/analytics/goals/${payload.goalId}`, {
    method: "PATCH",
    body: {
      progress_pct: payload.progress_pct,
      status: payload.status,
    },
    schema: careerGoalSchema,
  });
  return res.data;
}

export async function deleteCareerGoalRequest(goalId: string): Promise<void> {
  await apiRequest(`/analytics/goals/${goalId}`, { method: "DELETE" });
}

// ── Learning Engine ────────────────────────────────────────────────────────────
export async function listLearningPlans(): Promise<LearningPlan[]> {
  const res = await apiRequest("/learning/plans", {
    method: "GET",
    schema: z.array(learningPlanSchema),
  });
  return res.data;
}

export async function generateLearningPlanRequest(payload: {
  target_role: string;
  focus_skills?: string[];
  language: Locale;
}): Promise<LearningPlan> {
  const res = await apiRequest("/learning/recommendations", {
    method: "POST",
    body: payload,
    schema: learningPlanSchema,
  });
  return res.data;
}

export async function updateLearningItemRequest(payload: {
  itemId: string;
  status?: LearningItemStatus;
  record_click?: boolean;
}) {
  const res = await apiRequest(`/learning/items/${payload.itemId}`, {
    method: "PATCH",
    body: {
      status: payload.status,
      record_click: payload.record_click ?? false,
    },
    schema: learningItemSchema,
  });
  return res.data;
}

// ── Referral Program ───────────────────────────────────────────────────────────
export async function fetchReferralDashboard(): Promise<ReferralDashboard> {
  const res = await apiRequest("/referral/me", {
    method: "GET",
    schema: referralDashboardSchema,
  });
  return res.data;
}

export async function applyReferralCodeRequest(
  referral_code: string,
): Promise<ApplyReferralResponse> {
  const res = await apiRequest("/referral/apply", {
    method: "POST",
    body: { referral_code },
    schema: applyReferralResponseSchema,
  });
  return res.data;
}
