"use client";

import { CheckCircle2, Circle, ExternalLink, Globe, Sparkles, Upload } from "lucide-react";
import Link from "next/link";
import { QuotaBanner } from "@/components/shared/QuotaBanner";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLatestCareerQuery } from "@/features/career/hooks/use-career";
import { usePortfoliosQuery } from "@/features/portfolio/hooks/use-portfolio";
import { useUserProfileQuery } from "@/features/profile/hooks/use-profile";
import { getTaxonomyBreadcrumb } from "@/features/profile/taxonomy";
import { useResumesQuery } from "@/features/resume/hooks/use-resume";
import { useSubscriptionStatusQuery } from "@/features/subscription/hooks/use-subscription";
import { getDashboardDict, useI18n } from "@/lib/i18n";
import { DashboardActivityPanels } from "./DashboardActivityPanels";
import { DashboardKpiGrid } from "./DashboardKpiGrid";

export function CareerDashboard() {
  const { locale } = useI18n();
  const t = getDashboardDict(locale);

  const profileQuery = useUserProfileQuery();
  const subQuery = useSubscriptionStatusQuery();
  const resumesQuery = useResumesQuery();
  const careerQuery = useLatestCareerQuery();
  const portfoliosQuery = usePortfoliosQuery();

  const profile = profileQuery.data;
  const sub = subQuery.data;
  const resumes = resumesQuery.data;
  const career = careerQuery.data;
  const portfolios = portfoliosQuery.data;

  const completeness = profile?.completeness_score ?? 0;
  const hasAnalyzedResume = Boolean(
    resumes?.some((item) => typeof item.latest_ats_score === "number"),
  );
  const hasCareerPlan = Boolean(career?.latest_roadmap || career?.latest_skill_gap);
  const publishedPortfolio =
    portfolios?.find((p) => p.is_published && (p.language ?? p.content.language) === locale) ??
    portfolios?.find((p) => p.is_published) ??
    null;
  const taxonomyBreadcrumb = getTaxonomyBreadcrumb(
    profile?.industry_group_code,
    profile?.industry_sector_code,
    profile?.specialization_code,
    locale,
  );

  const isKpiLoading =
    profileQuery.isLoading ||
    subQuery.isLoading ||
    resumesQuery.isLoading ||
    careerQuery.isLoading ||
    portfoliosQuery.isLoading;

  const checklist = [
    { label: t.checklist.stepResume, href: "/resume", done: hasAnalyzedResume },
    { label: t.checklist.stepProfile(completeness), href: "/profile", done: completeness >= 60 },
    { label: t.checklist.stepCareer, href: "/career", done: hasCareerPlan },
    { label: t.checklist.stepPortfolio, href: "/portfolio", done: Boolean(publishedPortfolio) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <Link href="/profile" className="shrink-0" title={profile?.full_name ?? "Profile"}>
            <UserAvatar
              src={profile?.avatar_url}
              name={profile?.full_name}
              size="lg"
              className="ring-2 ring-primary/15 transition-opacity hover:opacity-90"
            />
          </Link>
          <div>
            {profileQuery.isLoading ? (
              <Skeleton className="h-8 w-56" />
            ) : (
              <h1 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
                {t.greeting(profile?.full_name)}
              </h1>
            )}
            <p className="mt-1 text-sm text-text-secondary">{t.subtitle}</p>
            {taxonomyBreadcrumb ? (
              <Badge variant="outline" className="mt-1.5 text-[11px]">
                {taxonomyBreadcrumb}
              </Badge>
            ) : null}
          </div>
        </div>
        <Button asChild>
          <Link href="/resume">
            <Upload className="mr-2 h-4 w-4" />
            {t.analyzeNewCv}
          </Link>
        </Button>
      </div>

      {sub ? (
        <QuotaBanner
          plan={sub.plan}
          remaining={sub.ai_quota_remaining}
          limit={sub.ai_quota_limit}
        />
      ) : null}

      <DashboardKpiGrid
        profile={profile}
        sub={sub}
        resumes={resumes}
        career={career}
        portfolios={portfolios}
        isLoading={isKpiLoading}
      />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-ai-accent" />
            <CardTitle className="text-base">{t.checklist.title}</CardTitle>
          </div>
          <span className="font-mono text-xs text-text-secondary">
            {t.checklist.completedCount(
              checklist.filter((c) => c.done).length,
              checklist.length,
            )}
          </span>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {checklist.map((step) => (
            <Link
              key={step.href}
              href={step.href}
              className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-colors hover:bg-surface-muted"
            >
              {step.done ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-text-muted" />
              )}
              <span className={step.done ? "text-text-secondary line-through" : "font-medium"}>
                {step.label}
              </span>
            </Link>
          ))}
        </CardContent>
      </Card>

      <DashboardActivityPanels
        resumes={resumes}
        career={career}
        isResumesLoading={resumesQuery.isLoading}
        isCareerLoading={careerQuery.isLoading}
      />

      <Card className="border-primary/20 bg-primary-soft/50">
        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Globe className="h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm text-foreground">
              {publishedPortfolio
                ? t.bottomCta.publishedText(publishedPortfolio.slug)
                : t.bottomCta.unpublishedText}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {publishedPortfolio ? (
              <Button size="sm" asChild>
                <Link
                  href={`/p/${publishedPortfolio.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.bottomCta.viewPublic}
                  <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </Button>
            ) : null}
            <Button size="sm" variant="outline" asChild>
              <Link href="/portfolio">
                {publishedPortfolio ? t.bottomCta.editPortfolio : t.bottomCta.openGenerator}
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
