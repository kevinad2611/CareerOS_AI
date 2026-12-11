"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCareerDict, useI18n } from "@/lib/i18n";
import type { SkillGapAnalysis } from "../schemas";

interface SkillGapTabProps {
  skillGap: SkillGapAnalysis;
  taxonomyBreadcrumb?: string | null;
}

const PRIORITY_VARIANT: Record<"high" | "medium" | "low", "error" | "warning" | "outline"> = {
  high: "error",
  medium: "warning",
  low: "outline",
};

export function SkillGapTab({ skillGap, taxonomyBreadcrumb }: SkillGapTabProps) {
  const { locale, isVi } = useI18n();
  const t = getCareerDict(locale).skillGapTab;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {t.readinessTitle} · {skillGap.target_role}
              </p>
              {taxonomyBreadcrumb ? (
                <Badge variant="outline" className="mt-1 text-[11px]">
                  {taxonomyBreadcrumb}
                </Badge>
              ) : null}
              <p className="mt-1 text-xs text-text-secondary">
                AI ({skillGap.model_used}) · Qdrant + BGE-M3 Benchmarks
              </p>
            </div>
            <span className="font-mono text-3xl font-bold text-primary">
              {skillGap.readiness_score}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${skillGap.readiness_score}%` }} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-success">
            <CheckCircle2 className="h-5 w-5" />
            {t.matchedTitle} ({skillGap.matched_skills.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {skillGap.matched_skills.length === 0 ? (
            <p className="text-sm text-text-secondary">
              {isVi
                ? "Cập nhật thêm kỹ năng trong Hồ sơ cá nhân để đối chiếu chính xác hơn."
                : "Add more skills in your Career Profile for a more precise match."}
            </p>
          ) : (
            skillGap.matched_skills.map((skill) => (
              <Badge key={skill} variant="success" className="px-3 py-1 text-xs">
                {skill}
              </Badge>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t.missingTitle} ({skillGap.missing_skills.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {skillGap.missing_skills.map((gap) => (
            <div key={gap.skill} className="rounded-lg border border-border bg-surface-muted/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-foreground">{gap.skill}</h4>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-text-secondary">
                    {gap.current_level}
                    <ArrowRight className="h-3 w-3" />
                    <span className="font-semibold text-foreground">{gap.required_level}</span>
                  </span>
                  <Badge variant={PRIORITY_VARIANT[gap.priority]}>
                    {gap.priority === "high"
                      ? t.priorityHigh
                      : gap.priority === "medium"
                        ? t.priorityMedium
                        : t.priorityLow}
                  </Badge>
                </div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                {gap.recommended_action}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
