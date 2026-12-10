import { apiRequest } from "@/lib/api-client";
import type { Locale } from "@/lib/i18n";
import {
  careerRoadmapResponseSchema,
  careerStateResponseSchema,
  skillGapResponseSchema,
  type CareerRoadmap,
  type CareerState,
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
