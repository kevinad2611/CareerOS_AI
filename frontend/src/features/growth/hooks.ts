"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PROFILE_QUERY_KEY } from "@/features/profile/hooks/use-profile";
import { SUBSCRIPTION_STATUS_QUERY_KEY } from "@/features/subscription/hooks/use-subscription";
import { ApiClientError } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import {
  analyzeSalaryRequest,
  applyReferralCodeRequest,
  completeInterviewSession,
  createCareerGoalRequest,
  createInterviewSession,
  deleteCareerGoalRequest,
  fetchAnalyticsOverview,
  fetchReferralDashboard,
  generateCoverLetterRequest,
  generateLearningPlanRequest,
  getInterviewSession,
  importLinkedInPdfRequest,
  importLinkedInTextRequest,
  listCoverLetters,
  listInterviewSessions,
  listLearningPlans,
  listLinkedInImports,
  listSalaryReports,
  submitInterviewAnswer,
  syncLinkedInImportRequest,
  updateCareerGoalRequest,
  updateLearningItemRequest,
} from "./api";

export const INTERVIEW_SESSIONS_KEY = ["interview-sessions"] as const;
export const SALARY_REPORTS_KEY = ["salary-reports"] as const;
export const COVER_LETTERS_KEY = ["cover-letters"] as const;
export const LINKEDIN_IMPORTS_KEY = ["linkedin-imports"] as const;
export const ANALYTICS_OVERVIEW_KEY = ["analytics-overview"] as const;
export const LEARNING_PLANS_KEY = ["learning-plans"] as const;
export const REFERRAL_ME_KEY = ["referral-me"] as const;

export function useInterviewSessionsQuery() {
  return useQuery({ queryKey: INTERVIEW_SESSIONS_KEY, queryFn: listInterviewSessions });
}

export function useInterviewSessionDetailQuery(sessionId: string | null) {
  return useQuery({
    queryKey: ["interview-session", sessionId],
    queryFn: () => getInterviewSession(sessionId as string),
    enabled: Boolean(sessionId),
  });
}

export function useCreateInterviewMutation() {
  const qc = useQueryClient();
  const { isVi } = useI18n();
  return useMutation({
    mutationFn: createInterviewSession,
    onSuccess: (data) => {
      void qc.invalidateQueries({ queryKey: INTERVIEW_SESSIONS_KEY });
      void qc.invalidateQueries({ queryKey: SUBSCRIPTION_STATUS_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: ANALYTICS_OVERVIEW_KEY });
      qc.setQueryData(["interview-session", data.session_id], data);
      toast.success(isVi ? "Đã khởi tạo phiên phỏng vấn AI!" : "AI interview session ready!");
    },
    onError: (err) => {
      if (err instanceof ApiClientError && err.status === 402) return;
      toast.error(err instanceof ApiClientError ? err.message : "Interview creation failed.");
    },
  });
}

export function useSubmitAnswerMutation() {
  const qc = useQueryClient();
  const { isVi } = useI18n();
  return useMutation({
    mutationFn: submitInterviewAnswer,
    onSuccess: (ans, vars) => {
      void qc.invalidateQueries({ queryKey: ["interview-session", vars.sessionId] });
      void qc.invalidateQueries({ queryKey: INTERVIEW_SESSIONS_KEY });
      toast.success(
        isVi ? `AI đã chấm điểm: ${ans.score}/100` : `AI scored your answer: ${ans.score}/100`,
      );
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Failed to evaluate answer.");
    },
  });
}

export function useCompleteInterviewMutation() {
  const qc = useQueryClient();
  const { isVi } = useI18n();
  return useMutation({
    mutationFn: completeInterviewSession,
    onSuccess: (data) => {
      qc.setQueryData(["interview-session", data.session_id], data);
      void qc.invalidateQueries({ queryKey: INTERVIEW_SESSIONS_KEY });
      void qc.invalidateQueries({ queryKey: ANALYTICS_OVERVIEW_KEY });
      toast.success(
        isVi
          ? `Hoàn tất phỏng vấn! Điểm tổng: ${data.overall_score ?? 0}/100`
          : `Interview completed! Overall score: ${data.overall_score ?? 0}/100`,
      );
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Failed to finalize session.");
    },
  });
}

export function useSalaryReportsQuery() {
  return useQuery({ queryKey: SALARY_REPORTS_KEY, queryFn: listSalaryReports });
}

export function useAnalyzeSalaryMutation() {
  const qc = useQueryClient();
  const { isVi } = useI18n();
  return useMutation({
    mutationFn: analyzeSalaryRequest,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: SALARY_REPORTS_KEY });
      void qc.invalidateQueries({ queryKey: SUBSCRIPTION_STATUS_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: ANALYTICS_OVERVIEW_KEY });
      toast.success(isVi ? "Đã tạo báo cáo Lương & Skill ROI!" : "Salary & Skill ROI report ready!");
    },
    onError: (err) => {
      if (err instanceof ApiClientError && err.status === 402) return;
      toast.error(err instanceof ApiClientError ? err.message : "Salary analysis failed.");
    },
  });
}

export function useCoverLettersQuery() {
  return useQuery({ queryKey: COVER_LETTERS_KEY, queryFn: listCoverLetters });
}

export function useGenerateCoverLetterMutation() {
  const qc = useQueryClient();
  const { isVi } = useI18n();
  return useMutation({
    mutationFn: generateCoverLetterRequest,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: COVER_LETTERS_KEY });
      void qc.invalidateQueries({ queryKey: SUBSCRIPTION_STATUS_QUERY_KEY });
      toast.success(isVi ? "Đã tạo Thư ứng tuyển chuẩn AI!" : "AI Cover Letter generated!");
    },
    onError: (err) => {
      if (err instanceof ApiClientError && err.status === 402) return;
      toast.error(err instanceof ApiClientError ? err.message : "Cover letter generation failed.");
    },
  });
}

export function useLinkedInImportsQuery() {
  return useQuery({ queryKey: LINKEDIN_IMPORTS_KEY, queryFn: listLinkedInImports });
}

export function useImportLinkedInTextMutation() {
  const qc = useQueryClient();
  const { isVi } = useI18n();
  return useMutation({
    mutationFn: importLinkedInTextRequest,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: LINKEDIN_IMPORTS_KEY });
      void qc.invalidateQueries({ queryKey: SUBSCRIPTION_STATUS_QUERY_KEY });
      toast.success(
        isVi ? "Đã chuẩn hóa hồ sơ LinkedIn — xem bảng so sánh bên dưới." : "LinkedIn profile parsed!",
      );
    },
    onError: (err) => {
      if (err instanceof ApiClientError && err.status === 402) return;
      toast.error(err instanceof ApiClientError ? err.message : "LinkedIn import failed.");
    },
  });
}

export function useImportLinkedInPdfMutation() {
  const qc = useQueryClient();
  const { isVi } = useI18n();
  return useMutation({
    mutationFn: importLinkedInPdfRequest,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: LINKEDIN_IMPORTS_KEY });
      void qc.invalidateQueries({ queryKey: SUBSCRIPTION_STATUS_QUERY_KEY });
      toast.success(
        isVi ? "Đã đọc file PDF LinkedIn — kiểm tra khác biệt trước khi đồng bộ." : "LinkedIn PDF parsed!",
      );
    },
    onError: (err) => {
      if (err instanceof ApiClientError && err.status === 402) return;
      toast.error(err instanceof ApiClientError ? err.message : "LinkedIn PDF import failed.");
    },
  });
}

export function useSyncLinkedInMutation() {
  const qc = useQueryClient();
  const { isVi } = useI18n();
  return useMutation({
    mutationFn: syncLinkedInImportRequest,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: LINKEDIN_IMPORTS_KEY });
      void qc.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: ANALYTICS_OVERVIEW_KEY });
      toast.success(isVi ? "Đã đồng bộ dữ liệu LinkedIn vào Hồ sơ!" : "Synced to CareerOS Profile!");
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "LinkedIn sync failed.");
    },
  });
}

export function useAnalyticsOverviewQuery() {
  return useQuery({ queryKey: ANALYTICS_OVERVIEW_KEY, queryFn: fetchAnalyticsOverview });
}

export function useCreateGoalMutation() {
  const qc = useQueryClient();
  const { isVi } = useI18n();
  return useMutation({
    mutationFn: createCareerGoalRequest,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ANALYTICS_OVERVIEW_KEY });
      toast.success(isVi ? "Đã thêm mục tiêu sự nghiệp!" : "Career goal added!");
    },
  });
}

export function useUpdateGoalMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateCareerGoalRequest,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ANALYTICS_OVERVIEW_KEY });
    },
  });
}

export function useDeleteGoalMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteCareerGoalRequest,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ANALYTICS_OVERVIEW_KEY });
    },
  });
}

export function useLearningPlansQuery() {
  return useQuery({ queryKey: LEARNING_PLANS_KEY, queryFn: listLearningPlans });
}

export function useGenerateLearningMutation() {
  const qc = useQueryClient();
  const { isVi } = useI18n();
  return useMutation({
    mutationFn: generateLearningPlanRequest,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: LEARNING_PLANS_KEY });
      void qc.invalidateQueries({ queryKey: SUBSCRIPTION_STATUS_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: ANALYTICS_OVERVIEW_KEY });
      toast.success(isVi ? "Đã tạo Lộ trình học tập & Chứng chỉ!" : "Learning plan generated!");
    },
    onError: (err) => {
      if (err instanceof ApiClientError && err.status === 402) return;
      toast.error(err instanceof ApiClientError ? err.message : "Learning generation failed.");
    },
  });
}

export function useUpdateLearningItemMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateLearningItemRequest,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: LEARNING_PLANS_KEY });
      void qc.invalidateQueries({ queryKey: ANALYTICS_OVERVIEW_KEY });
    },
  });
}

export function useReferralDashboardQuery() {
  return useQuery({ queryKey: REFERRAL_ME_KEY, queryFn: fetchReferralDashboard });
}

export function useApplyReferralMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: applyReferralCodeRequest,
    onSuccess: (res) => {
      void qc.invalidateQueries({ queryKey: REFERRAL_ME_KEY });
      void qc.invalidateQueries({ queryKey: SUBSCRIPTION_STATUS_QUERY_KEY });
      toast.success(res.message);
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Invalid referral code.");
    },
  });
}
