"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { CareerState } from "@/features/career/schemas";
import type { PortfolioItem } from "@/features/portfolio/schemas";
import type { ProfileResponse } from "@/features/profile/schemas";
import type { ResumeListItem } from "@/features/resume/schemas";
import type { SubscriptionStatus } from "@/features/subscription/schemas";
import { getDashboardDict, useI18n } from "@/lib/i18n";

interface DashboardKpiGridProps {
  profile: ProfileResponse | undefined;
  sub: SubscriptionStatus | undefined;
  resumes: ResumeListItem[] | undefined;
  career: CareerState | undefined;
  portfolios: PortfolioItem[] | undefined;
  isLoading: boolean;
}

function getQuotaBarClass(isPremium: boolean, remaining: number): string {
  if (isPremium) return "bg-ai-accent";
  if (remaining <= 0) return "bg-error";
  return remaining <= 1 ? "bg-warning" : "bg-primary";
}

export function DashboardKpiGrid({
  profile,
  sub,
  resumes,
  career,
  portfolios,
  isLoading,
}: DashboardKpiGridProps) {
  const { locale } = useI18n();
  const kpi = getDashboardDict(locale).kpi;

  const analyzedResume = resumes?.find((item) => typeof item.latest_ats_score === "number");
  const latestResume = resumes?.[0];

  const isPremium = sub?.plan === "premium";
  const isUnlimited = isPremium || (sub != null && sub.ai_quota_limit === null);
  const quotaLimit = sub?.ai_quota_limit ?? 5;
  const quotaUsed = sub?.ai_quota_used ?? 0;
  const quotaRemaining = sub?.ai_quota_remaining ?? Math.max(0, quotaLimit - quotaUsed);
  const quotaUsedPct = isUnlimited ? 100 : quotaLimit > 0 ? Math.min(100, Math.round((quotaUsed / quotaLimit) * 100)) : 0;
  const quotaBarClass = getQuotaBarClass(isUnlimited, quotaRemaining);

  const scoreTone =
    analyzedResume && typeof analyzedResume.latest_ats_score === "number"
      ? analyzedResume.latest_ats_score >= 75
        ? "text-success"
        : analyzedResume.latest_ats_score >= 50
          ? "text-warning"
          : "text-error"
      : "text-foreground";

  const roadmap = career?.latest_roadmap ?? null;
  const totalActions = roadmap?.roadmap.length ?? 12;
  const completedActions = roadmap?.roadmap.filter((m) => m.completed).length ?? 0;
  const roadmapLabel = roadmap
    ? `${roadmap.current_role} → ${roadmap.target_role}`
    : profile?.current_role && profile?.target_role
      ? `${profile.current_role} → ${profile.target_role}`
      : kpi.noRoadmap;

  const publishedPortfolios = (portfolios ?? []).filter((p) => p.is_published);
  const publishedPortfolio =
    publishedPortfolios.find((p) => (p.language ?? p.content.language) === locale) ??
    publishedPortfolios[0] ??
    portfolios?.[0] ??
    null;
  const publishedLangs = Array.from(
    new Set(publishedPortfolios.map((p) => (p.language ?? p.content.language ?? "vi").toUpperCase())),
  );

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="pb-2">
          <p className="text-xs font-medium text-text-secondary">{kpi.latestAts}</p>
        </CardHeader>
        <CardContent className="space-y-1">
          {isLoading ? (
            <Skeleton className="h-9 w-24" />
          ) : analyzedResume && typeof analyzedResume.latest_ats_score === "number" ? (
            <>
              <p className={`font-mono text-3xl font-bold ${scoreTone}`}>
                {analyzedResume.latest_ats_score}
                <span className="text-lg font-medium text-text-secondary">/100</span>
              </p>
              <p className="truncate text-xs text-text-secondary" title={analyzedResume.file_name}>
                {analyzedResume.file_name}
              </p>
              <Link href="/resume" className="inline-block text-xs font-medium text-primary hover:underline">
                {kpi.viewAnalysis}
              </Link>
            </>
          ) : (
            <>
              <p className="font-mono text-3xl font-bold text-foreground">--/100</p>
              <Link href="/resume" className="text-xs font-medium text-primary hover:underline">
                {latestResume ? kpi.analyzeFile(latestResume.file_name) : kpi.uploadToScore}
              </Link>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <p className="text-xs font-medium text-text-secondary">{kpi.aiQuota}</p>
        </CardHeader>
        <CardContent className="space-y-2">
          {isLoading ? (
            <Skeleton className="h-9 w-28" />
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-3xl font-bold text-foreground">
                  {isUnlimited ? "∞" : `${quotaUsed}/${quotaLimit}`}
                </p>
                <Badge variant={isPremium ? "ai" : isUnlimited ? "success" : quotaRemaining <= 0 ? "error" : "default"}>
                  {isPremium ? kpi.premiumPlan : isUnlimited ? "Dev Unlimited" : kpi.freePlan}
                </Badge>
              </div>
              <div className="h-1.5 w-full rounded-full bg-surface-muted">
                <div className={`h-full rounded-full transition-all ${quotaBarClass}`} style={{ width: `${quotaUsedPct}%` }} />
              </div>
              <p className="text-xs text-text-secondary">
                {isUnlimited
                  ? `${kpi.unlimitedQuota} (${quotaUsed})`
                  : quotaRemaining <= 0
                    ? kpi.exhaustedQuota
                    : kpi.quotaSummary(quotaUsed, quotaRemaining)}
              </p>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <p className="text-xs font-medium text-text-secondary">{kpi.careerRoadmap}</p>
        </CardHeader>
        <CardContent className="space-y-1">
          {isLoading ? (
            <Skeleton className="h-9 w-24" />
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-3xl font-bold text-foreground">
                  {completedActions}/{totalActions}
                </p>
                {career?.latest_skill_gap ? (
                  <Badge variant="ai">{kpi.readiness(career.latest_skill_gap.readiness_score)}</Badge>
                ) : roadmap ? (
                  <Badge variant="success">{kpi.initialized}</Badge>
                ) : null}
              </div>
              <p className="truncate text-xs text-text-secondary" title={roadmapLabel}>
                {roadmapLabel}
              </p>
              <Link href="/career" className="inline-block text-xs font-medium text-primary hover:underline">
                {roadmap ? kpi.continueRoadmap : kpi.createRoadmap}
              </Link>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <p className="text-xs font-medium text-text-secondary">{kpi.portfolioStatus}</p>
        </CardHeader>
        <CardContent className="space-y-2">
          {isLoading ? (
            <Skeleton className="h-9 w-28" />
          ) : publishedPortfolio ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant={publishedPortfolio.is_published ? "success" : "warning"}>
                  {publishedPortfolio.is_published ? kpi.published : kpi.draft}
                </Badge>
                {publishedLangs.map((code) => (
                  <Badge key={code} variant="outline" className="font-mono text-[10px]">
                    {code}
                  </Badge>
                ))}
              </div>
              <div className="flex flex-col gap-1">
                <Link
                  href={`/p/${publishedPortfolio.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 truncate font-mono text-xs font-medium text-primary hover:underline"
                >
                  /p/{publishedPortfolio.slug}
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </Link>
                <Link href="/portfolio" className="text-xs text-text-secondary hover:text-foreground">
                  {kpi.managePortfolio}
                </Link>
              </div>
            </>
          ) : (
            <>
              <Badge variant="outline">{kpi.unpublished}</Badge>
              <div>
                <Link href="/portfolio" className="text-xs font-medium text-primary hover:underline">
                  {kpi.createPortfolio}
                </Link>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
