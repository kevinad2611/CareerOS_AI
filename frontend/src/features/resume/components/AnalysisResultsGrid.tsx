"use client";

import { AlertTriangle, CheckCircle2, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useUpdateUserProfileMutation,
  useUserProfileQuery,
} from "@/features/profile/hooks/use-profile";
import { getResumeDict, useI18n } from "@/lib/i18n";
import type { ResumeAnalysis } from "../schemas";
import { AtsScoreCard } from "./AtsScoreCard";

interface AnalysisResultsGridProps {
  analysis: ResumeAnalysis;
}

const PRIORITY_BADGE: Record<"high" | "medium" | "low", "error" | "warning" | "outline"> = {
  high: "error",
  medium: "warning",
  low: "outline",
};

export function AnalysisResultsGrid({ analysis }: AnalysisResultsGridProps) {
  const { locale, isVi } = useI18n();
  const t = getResumeDict(locale).results;
  const profileQuery = useUserProfileQuery();
  const updateProfile = useUpdateUserProfileMutation();

  async function handleSyncSkillsToProfile() {
    const profile = profileQuery.data;
    if (!profile) {
      toast.error(isVi ? "Chưa tải được hồ sơ cá nhân để đồng bộ." : "User profile not loaded yet.");
      return;
    }

    const existingNames = new Set(profile.skills.map((s) => s.name.trim().toLowerCase()));
    const additions = analysis.extracted_skills
      .filter((name) => !existingNames.has(name.trim().toLowerCase()))
      .map((name) => ({
        name: name.trim(),
        proficiency: "intermediate" as const,
        years_of_experience: 1,
        category: null,
      }));

    if (additions.length === 0) {
      toast.info(
        isVi
          ? "Toàn bộ kỹ năng từ CV đã có trong Hồ sơ cá nhân."
          : "All extracted skills are already in your Career Profile.",
      );
      return;
    }

    const { completeness_score: _score, avatar_url: _avatar, ...rest } = profile;
    void _score;
    void _avatar;
    await updateProfile.mutateAsync({
      ...rest,
      skills: [...rest.skills, ...additions],
    });
  }

  return (
    <div className="space-y-6">
      <AtsScoreCard
        analysis={analysis}
        candidateName={profileQuery.data?.full_name}
        candidateTitle={profileQuery.data?.title ?? profileQuery.data?.current_role}
        avatarUrl={profileQuery.data?.avatar_url}
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">
              {t.extractedSkillsTitle} ({analysis.extracted_skills.length})
            </CardTitle>
            <p className="mt-1 text-xs text-text-secondary">
              {isVi
                ? "Đồng bộ nhanh vào Hồ sơ cá nhân để dùng cho Career Coach và Portfolio."
                : "Sync directly into your Career Profile for Career Coach and Portfolio generation."}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={handleSyncSkillsToProfile}
            disabled={updateProfile.isPending || !profileQuery.data}
          >
            {updateProfile.isPending ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-1.5 h-4 w-4" />
            )}
            {isVi ? "Đồng bộ vào Hồ sơ" : "Sync to Profile"}
          </Button>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {analysis.extracted_skills.map((skill) => (
            <Badge key={skill} variant="default" className="px-3 py-1 text-xs">
              {skill}
            </Badge>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="border-success/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-success">
              <CheckCircle2 className="h-5 w-5" />
              {t.strengthsTitle}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5 text-sm text-foreground">
              {analysis.strengths.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-error/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-error">
              <AlertTriangle className="h-5 w-5" />
              {t.weaknessesTitle}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5 text-sm text-foreground">
              {analysis.weaknesses.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-error" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-5 w-5 text-ai-accent" />
            {t.recommendationsTitle}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {analysis.recommendations.map((rec, idx) => (
            <div
              key={`${rec.section}-${idx}`}
              className="flex flex-col gap-2 rounded-lg border border-border bg-surface-muted/40 p-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={PRIORITY_BADGE[rec.priority]}>
                    {rec.priority === "high"
                      ? t.priorityHigh
                      : rec.priority === "medium"
                        ? t.priorityMedium
                        : t.priorityLow}
                  </Badge>
                  <span className="font-mono text-xs uppercase text-text-secondary">
                    {rec.section}
                  </span>
                </div>
                <p className="text-sm text-foreground">{rec.suggestion}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
