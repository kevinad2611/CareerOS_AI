"use client";

import { CheckCircle2, Circle, Compass, FilePenLine, FileText } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { localizeRoadmapMilestone } from "@/features/career/roadmap-i18n";
import type { CareerState } from "@/features/career/schemas";
import type { ResumeListItem } from "@/features/resume/schemas";
import { getDashboardDict, useI18n } from "@/lib/i18n";

interface DashboardActivityPanelsProps {
  resumes: ResumeListItem[] | undefined;
  career: CareerState | undefined;
  isResumesLoading: boolean;
  isCareerLoading: boolean;
}

function getAtsBadgeVariant(score: number): "success" | "warning" | "error" {
  if (score >= 75) return "success";
  if (score >= 50) return "warning";
  return "error";
}

export function DashboardActivityPanels({
  resumes,
  career,
  isResumesLoading,
  isCareerLoading,
}: DashboardActivityPanelsProps) {
  const { locale } = useI18n();
  const p = getDashboardDict(locale).panels;
  const dateLocale = locale === "vi" ? "vi-VN" : "en-US";

  const recentResumes = resumes?.slice(0, 4) ?? [];
  const roadmap = career?.latest_roadmap ?? null;
  const indexedMilestones = roadmap
    ? roadmap.roadmap.map((step, originalIndex) => ({ step, originalIndex }))
    : [];
  const upcomingActions = [
    ...indexedMilestones.filter((item) => !item.step.completed),
    ...indexedMilestones.filter((item) => item.step.completed),
  ].slice(0, 4);

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      {isResumesLoading ? (
        <Card>
          <CardHeader><Skeleton className="h-5 w-48" /></CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </CardContent>
        </Card>
      ) : recentResumes.length > 0 ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">{p.resumeHistoryTitle}</CardTitle>
            </div>
            <Button size="sm" variant="ghost" asChild>
              <Link href="/resume">{p.viewAll}</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {recentResumes.map((item) => (
              <Link
                key={item.resume_id}
                href="/resume"
                className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-surface-muted"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{item.file_name}</p>
                  <p className="font-mono text-xs text-text-secondary">
                    {(item.file_size_bytes / 1024).toFixed(1)} KB ·{" "}
                    {new Date(item.created_at).toLocaleDateString(dateLocale)}
                  </p>
                </div>
                {typeof item.latest_ats_score === "number" ? (
                  <Badge variant={getAtsBadgeVariant(item.latest_ats_score)}>
                    ATS {item.latest_ats_score}/100
                  </Badge>
                ) : (
                  <Badge variant="outline">{p.notScored}</Badge>
                )}
              </Link>
            ))}
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          icon={FileText}
          title={p.emptyResumeTitle}
          description={p.emptyResumeDesc}
          ctaLabel={p.emptyResumeCta}
          ctaHref="/resume"
        />
      )}

      {isCareerLoading ? (
        <Card>
          <CardHeader><Skeleton className="h-5 w-52" /></CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </CardContent>
        </Card>
      ) : roadmap && upcomingActions.length > 0 ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 shrink-0 text-ai-accent" />
                <CardTitle className="truncate text-base">{p.roadmapActionsTitle}</CardTitle>
              </div>
              <p className="mt-0.5 truncate text-xs text-text-secondary">
                {roadmap.current_role} → {roadmap.target_role}
              </p>
            </div>
            <Button size="sm" variant="ghost" asChild>
              <Link href="/career">{p.openRoadmap}</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {upcomingActions.map(({ step, originalIndex }) => {
              const localized = localizeRoadmapMilestone(step, locale);
              return (
                <div
                  key={`${step.quarter}-${step.month}-${originalIndex}`}
                  className="flex flex-col gap-2 rounded-lg border border-border p-3 transition-colors hover:bg-surface-muted/60 sm:flex-row sm:items-center sm:justify-between"
                >
                  <Link href="/career" className="flex min-w-0 flex-1 items-start gap-3">
                    {step.completed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className="shrink-0 whitespace-nowrap font-mono text-[10px]"
                        >
                          {step.quarter} · {p.monthPrefix}
                          {step.month}
                        </Badge>
                        <p
                          className={`truncate text-sm font-medium ${
                            step.completed ? "text-text-secondary line-through" : "text-foreground"
                          }`}
                          title={localized.title}
                        >
                          {localized.title}
                        </p>
                      </div>
                      <p
                        className="mt-1 line-clamp-1 text-xs text-text-secondary"
                        title={localized.deliverable}
                      >
                        {p.deliverablePrefix} {localized.deliverable}
                      </p>
                    </div>
                  </Link>

                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 shrink-0 self-start whitespace-nowrap px-2.5 text-[11px] sm:self-center"
                    asChild
                  >
                    <Link href={`/career?draftMilestone=${originalIndex}`}>
                      <FilePenLine className="mr-1 h-3 w-3 text-primary" />
                      {p.draftDeliverable}
                    </Link>
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          icon={Compass}
          title={p.emptyRoadmapTitle}
          description={p.emptyRoadmapDesc}
          ctaLabel={p.emptyRoadmapCta}
          ctaHref="/career"
        />
      )}
    </section>
  );
}
