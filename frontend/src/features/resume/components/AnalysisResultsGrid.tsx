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
  const profileQuery = useUserProfileQuery();
  const updateProfile = useUpdateUserProfileMutation();

  async function handleSyncSkillsToProfile() {
    const profile = profileQuery.data;
    if (!profile) {
      toast.error("Chưa tải được hồ sơ cá nhân để đồng bộ.");
      return;
    }

    const existingNames = new Set(
      profile.skills.map((s) => s.name.trim().toLowerCase()),
    );
    const additions = analysis.extracted_skills
      .filter((name) => !existingNames.has(name.trim().toLowerCase()))
      .map((name) => ({
        name: name.trim(),
        proficiency: "intermediate" as const,
        years_of_experience: 1,
        category: null,
      }));

    if (additions.length === 0) {
      toast.info("Toàn bộ kỹ năng từ CV đã có trong Hồ sơ cá nhân.");
      return;
    }

    const { completeness_score: _score, ...rest } = profile;
    void _score;
    await updateProfile.mutateAsync({
      ...rest,
      skills: [...rest.skills, ...additions],
    });
  }

  return (
    <div className="space-y-6">
      <AtsScoreCard analysis={analysis} />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">
              Kỹ năng trích xuất từ CV ({analysis.extracted_skills.length})
            </CardTitle>
            <p className="mt-1 text-xs text-text-secondary">
              Đồng bộ nhanh vào User Profile để dùng cho Career Coach và Portfolio.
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
            Đồng bộ vào User Profile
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
              Điểm mạnh (Strengths)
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
              Điểm cần khắc phục (Weaknesses)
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
            Đề xuất cải thiện cụ thể (Actionable Recommendations)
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
                  <Badge variant={PRIORITY_BADGE[rec.priority]} className="uppercase">
                    {rec.priority}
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
