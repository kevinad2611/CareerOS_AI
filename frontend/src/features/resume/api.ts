import { apiRequest } from "@/lib/api-client";
import type { Locale } from "@/lib/i18n";
import {
  resumeAnalysisSchema,
  resumeDetailResponseSchema,
  resumeListResponseSchema,
  resumeUploadResponseSchema,
  type ResumeAnalysis,
  type ResumeDetail,
  type ResumeListItem,
  type ResumeUploadResponse,
} from "./schemas";

export async function uploadResumeFile(file: File): Promise<ResumeUploadResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await apiRequest("/resume/upload", {
    method: "POST",
    body: formData,
    schema: resumeUploadResponseSchema,
  });
  return res.data;
}

export async function analyzeResumeRequest(input: {
  resume_id: string;
  target_role?: string;
  language?: Locale;
}): Promise<ResumeAnalysis> {
  const res = await apiRequest("/resume/analyze", {
    method: "POST",
    body: input,
    schema: resumeAnalysisSchema,
  });
  return res.data;
}

export async function fetchResumesList(): Promise<ResumeListItem[]> {
  const res = await apiRequest("/resume", {
    method: "GET",
    schema: resumeListResponseSchema,
  });
  return res.data;
}

export async function fetchResumeDetail(resumeId: string): Promise<ResumeDetail> {
  const res = await apiRequest(`/resume/${resumeId}`, {
    method: "GET",
    schema: resumeDetailResponseSchema,
  });
  return res.data;
}
