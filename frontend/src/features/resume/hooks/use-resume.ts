"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiClientError } from "@/lib/api-client";
import {
  analyzeResumeRequest,
  fetchResumeDetail,
  fetchResumesList,
  uploadResumeFile,
} from "../api";

export const RESUMES_QUERY_KEY = ["resumes"] as const;

export function useResumesQuery() {
  return useQuery({
    queryKey: RESUMES_QUERY_KEY,
    queryFn: fetchResumesList,
  });
}

export function useResumeDetailQuery(resumeId: string | null) {
  return useQuery({
    queryKey: ["resume-detail", resumeId],
    queryFn: () => fetchResumeDetail(resumeId as string),
    enabled: Boolean(resumeId),
  });
}

export function useUploadResumeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadResumeFile,
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: RESUMES_QUERY_KEY });
      toast.success(`Đã tải lên và trích xuất CV "${data.file_name}" thành công!`);
    },
    onError: (error) => {
      const msg =
        error instanceof ApiClientError
          ? error.message
          : "Không thể tải lên CV. Vui lòng thử lại.";
      toast.error(msg, { duration: 6000 });
    },
  });
}

export function useAnalyzeResumeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: analyzeResumeRequest,
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: RESUMES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ["resume-detail", data.resume_id] });
      toast.success(`Hoàn tất phân tích ATS — Điểm của bạn: ${data.ats_score}/100`);
    },
    onError: (error) => {
      if (error instanceof ApiClientError && error.status === 402) {
        return;
      }
      const msg =
        error instanceof ApiClientError
          ? error.message
          : "Phân tích CV gặp sự cố. Vui lòng thử lại.";
      toast.error(msg, { duration: 6000 });
    },
  });
}
