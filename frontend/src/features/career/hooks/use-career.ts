"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiClientError } from "@/lib/api-client";
import {
  analyzeSkillGapRequest,
  fetchLatestCareerState,
  generateCareerRoadmap,
  toggleRoadmapMilestoneRequest,
} from "../api";

export const CAREER_STATE_QUERY_KEY = ["career-state"] as const;

export function useLatestCareerQuery() {
  return useQuery({
    queryKey: CAREER_STATE_QUERY_KEY,
    queryFn: fetchLatestCareerState,
  });
}

export function useGenerateRoadmapMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: generateCareerRoadmap,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CAREER_STATE_QUERY_KEY });
      toast.success("Đã tạo 12-Month Career Roadmap thành công!");
    },
    onError: (error) => {
      if (error instanceof ApiClientError && error.status === 402) return;
      const msg =
        error instanceof ApiClientError
          ? error.message
          : "Không thể tạo lộ trình sự nghiệp.";
      toast.error(msg, { duration: 6000 });
    },
  });
}

export function useAnalyzeSkillGapMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: analyzeSkillGapRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CAREER_STATE_QUERY_KEY });
      toast.success("Đã hoàn tất phân tích Skill Gap!");
    },
    onError: (error) => {
      if (error instanceof ApiClientError && error.status === 402) return;
      const msg =
        error instanceof ApiClientError
          ? error.message
          : "Không thể phân tích Skill Gap.";
      toast.error(msg, { duration: 6000 });
    },
  });
}

export function useToggleMilestoneMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: toggleRoadmapMilestoneRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CAREER_STATE_QUERY_KEY });
    },
    onError: (error) => {
      const msg =
        error instanceof ApiClientError
          ? error.message
          : "Không thể cập nhật tiến độ hành động.";
      toast.error(msg);
    },
  });
}
