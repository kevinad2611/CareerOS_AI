import { apiRequest } from "@/lib/api-client";
import type { Locale } from "@/lib/i18n";
import {
  careerRoadmapResponseSchema,
  careerStateResponseSchema,
  deliverableDraftResponseSchema,
  skillGapResponseSchema,
  type CareerRoadmap,
  type CareerState,
  type DeliverableDraftResponse,
  type SkillGapAnalysis,
} from "./schemas";

export async function fetchLatestCareerState(): Promise<CareerState> {
  const res = await apiRequest("/career/roadmap", {
    method: "GET",
    schema: careerStateResponseSchema,
  });
  return res.data;
}

export async function generateCareerRoadmap(input: {
  current_role: string;
  target_role: string;
  language?: Locale;
  industry_group_code?: string | null;
  industry_sector_code?: string | null;
  specialization_code?: string | null;
}): Promise<CareerRoadmap> {
  const res = await apiRequest("/career/roadmap", {
    method: "POST",
    body: input,
    schema: careerRoadmapResponseSchema,
  });
  return res.data;
}

export async function analyzeSkillGapRequest(input: {
  current_role: string;
  target_role: string;
  current_skills?: string[];
  roadmap_id?: string;
  language?: Locale;
  industry_group_code?: string | null;
  industry_sector_code?: string | null;
  specialization_code?: string | null;
}): Promise<SkillGapAnalysis> {
  const res = await apiRequest("/career/skill-gap", {
    method: "POST",
    body: input,
    schema: skillGapResponseSchema,
  });
  return res.data;
}

export async function toggleRoadmapMilestoneRequest(input: {
  roadmap_id: string;
  index: number;
  completed: boolean;
}): Promise<CareerRoadmap> {
  const res = await apiRequest(`/career/roadmap/${input.roadmap_id}/milestones`, {
    method: "PATCH",
    body: { index: input.index, completed: input.completed },
    schema: careerRoadmapResponseSchema,
  });
  return res.data;
}

export async function draftMilestoneDeliverableRequest(input: {
  roadmap_id: string;
  index: number;
  language: Locale;
}): Promise<DeliverableDraftResponse> {
  const res = await apiRequest(`/career/roadmap/${input.roadmap_id}/draft-deliverable`, {
    method: "POST",
    body: { index: input.index, language: input.language },
    schema: deliverableDraftResponseSchema,
  });
  return res.data;
}
