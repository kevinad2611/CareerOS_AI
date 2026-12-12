"use client";

import { FileCheck2, FileSearch, FileText, Mail, Sparkles, Upload } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AiProgressStepper } from "@/components/shared/AiProgressStepper";
import { EmptyState } from "@/components/shared/EmptyState";
import { OutputLanguageSelector } from "@/components/shared/OutputLanguageSelector";
import { QuotaBanner } from "@/components/shared/QuotaBanner";
import { UpgradePaywallModal } from "@/components/shared/UpgradePaywallModal";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserProfileQuery } from "@/features/profile/hooks/use-profile";
import { getTaxonomyBreadcrumb } from "@/features/profile/taxonomy";
import { useSubscriptionStatusQuery } from "@/features/subscription/hooks/use-subscription";
import { ApiClientError } from "@/lib/api-client";
import { getCommonDict, getResumeDict, useI18n, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  useAnalyzeResumeMutation,
  useResumeDetailQuery,
  useResumesQuery,
  useUploadResumeMutation,
} from "../hooks/use-resume";
import type { ResumeAnalysis } from "../schemas";
import { AnalysisResultsGrid } from "./AnalysisResultsGrid";
import { CoverLetterPanel } from "./CoverLetterPanel";
import { JobMatchPanel } from "./JobMatchPanel";
import { ProfileCvGeneratorPanel } from "./ProfileCvGeneratorPanel";
import { ResumeUploadDropzone } from "./ResumeUploadDropzone";

export function ResumeAnalyzerWorkspace() {
  const searchParams = useSearchParams();
  const { locale } = useI18n();
  const t = getResumeDict(locale);
  const outLang = getCommonDict(locale).outputLanguage;
  const dateLocale = locale === "vi" ? "vi-VN" : "en-US";

  const profileQuery = useUserProfileQuery();
  const resumesQuery = useResumesQuery();
  const subQuery = useSubscriptionStatusQuery();
  const uploadMutation = useUploadResumeMutation();
  const analyzeMutation = useAnalyzeResumeMutation();

  const initialTab =
    searchParams.get("tab") === "cover-letter"
      ? "cover-letter"
      : searchParams.get("tab") === "jd-match"
        ? "jd-match"
        : searchParams.get("tab") === "generate"
          ? "generate"
          : "analyze";
  const [activeTab, setActiveTab] = useState<
    "analyze" | "generate" | "jd-match" | "cover-letter"
  >(initialTab);
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);
  const [targetRole, setTargetRole] = useState("");
  const [outputLanguage, setOutputLanguage] = useState<Locale>(locale);
  const [activeAnalysis, setActiveAnalysis] = useState<ResumeAnalysis | null>(null);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallReason, setPaywallReason] = useState<string | undefined>(undefined);

  useEffect(() => {
    setOutputLanguage(locale);
  }, [locale]);

  useEffect(() => {
    if (!targetRole && profileQuery.data?.target_role) {
      setTargetRole(profileQuery.data.target_role);
    }
  }, [profileQuery.data?.target_role, targetRole]);

  const detailQuery = useResumeDetailQuery(selectedResumeId);
  const displayedAnalysis = activeAnalysis ?? detailQuery.data?.latest_analysis ?? null;
  const taxonomyBreadcrumb = getTaxonomyBreadcrumb(
    profileQuery.data?.industry_group_code,
    profileQuery.data?.industry_sector_code,
    profileQuery.data?.specialization_code,
    locale,
  );

  async function handleFileSelected(file: File) {
    try {
      const uploaded = await uploadMutation.mutateAsync(file);
      setSelectedResumeId(uploaded.resume_id);
      setActiveAnalysis(null);
    } catch {
      // Handled by useUploadResumeMutation onError toast.
    }
  }

  async function handleAnalyze(resumeId: string, langOverride?: Locale) {
    try {
      const result = await analyzeMutation.mutateAsync({
        resume_id: resumeId,
        target_role: targetRole.trim() || undefined,
        language: langOverride ?? outputLanguage,
      });
      setActiveAnalysis(result);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        setPaywallReason(error.message);
        setPaywallOpen(true);
      }
    }
  }

  function handleScoreGeneratedCv(resumeId: string, lang: Locale) {
    setSelectedResumeId(resumeId);
    setOutputLanguage(lang);
    setActiveTab("analyze");
    void handleAnalyze(resumeId, lang);
  }

  return (
    <div className="space-y-6">
      {subQuery.data ? (
        <QuotaBanner
          plan={subQuery.data.plan}
          remaining={subQuery.data.ai_quota_remaining}
          limit={subQuery.data.ai_quota_limit}
        />
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "analyze"}
          onClick={() => setActiveTab("analyze")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all",
            activeTab === "analyze"
              ? "border-primary bg-primary text-white shadow-sm"
              : "border-border bg-surface text-text-secondary hover:border-primary/40 hover:text-foreground",
          )}
        >
          <Upload className="h-4 w-4" />
          {t.tabs.analyze}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "generate"}
          onClick={() => setActiveTab("generate")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all",
            activeTab === "generate"
              ? "border-primary bg-primary text-white shadow-sm"
              : "border-border bg-surface text-text-secondary hover:border-primary/40 hover:text-foreground",
          )}
        >
          <FileCheck2 className="h-4 w-4" />
          {t.tabs.generate}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "jd-match"}
          onClick={() => setActiveTab("jd-match")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all",
            activeTab === "jd-match"
              ? "border-primary bg-primary text-white shadow-sm"
              : "border-border bg-surface text-text-secondary hover:border-primary/40 hover:text-foreground",
          )}
        >
          <FileSearch className="h-4 w-4" />
          {t.tabs.jdMatch}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "cover-letter"}
          onClick={() => setActiveTab("cover-letter")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all",
            activeTab === "cover-letter"
              ? "border-primary bg-primary text-white shadow-sm"
              : "border-border bg-surface text-text-secondary hover:border-primary/40 hover:text-foreground",
          )}
        >
          <Mail className="h-4 w-4" />
          {locale === "vi" ? "Thư ứng tuyển AI" : "AI Cover Letter"}
        </button>
      </div>

      {activeTab === "generate" ? (
        <ProfileCvGeneratorPanel
          profile={profileQuery.data}
          isProfileLoading={profileQuery.isLoading}
          isScoring={analyzeMutation.isPending}
          onScoreGeneratedCv={handleScoreGeneratedCv}
          onQuotaExceeded={() => setPaywallOpen(true)}
        />
      ) : activeTab === "jd-match" ? (
        <JobMatchPanel
          resumes={resumesQuery.data ?? []}
          onQuotaExceeded={() => setPaywallOpen(true)}
        />
      ) : activeTab === "cover-letter" ? (
        <CoverLetterPanel
          resumes={resumesQuery.data ?? []}
          onQuotaExceeded={(reason) => {
            setPaywallReason(reason);
            setPaywallOpen(true);
          }}
        />
      ) : (
        <>
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">{t.uploadCardTitle}</CardTitle>
          {profileQuery.data ? (
            <div className="flex flex-wrap items-center gap-2">
              {taxonomyBreadcrumb ? (
                <Badge variant="outline" className="max-w-[320px] truncate text-[11px]">
                  {taxonomyBreadcrumb}
                </Badge>
              ) : null}
              <Link
                href="/profile"
                className="flex items-center gap-2.5 rounded-full border border-border bg-surface-muted/60 py-1 pl-1 pr-3 text-xs transition-colors hover:bg-surface-muted"
              >
                <UserAvatar
                  src={profileQuery.data.avatar_url}
                  name={profileQuery.data.full_name}
                  size="xs"
                />
                <span className="font-medium text-foreground">{profileQuery.data.full_name}</span>
              </Link>
            </div>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4">
          <ResumeUploadDropzone
            isUploading={uploadMutation.isPending}
            onFileSelected={handleFileSelected}
          />

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="space-y-1.5 lg:col-span-5">
              <Label htmlFor="resume-target-role">{t.targetRoleLabel}</Label>
              <Input
                id="resume-target-role"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder={t.targetRolePlaceholder}
              />
            </div>
            <div className="lg:col-span-4">
              <OutputLanguageSelector
                id="resume-output-language"
                label={outLang.resumeLabel}
                value={outputLanguage}
                onChange={setOutputLanguage}
                disabled={analyzeMutation.isPending}
              />
            </div>
            <div className="flex items-end lg:col-span-3">
              <Button
                type="button"
                className="w-full"
                disabled={!selectedResumeId || analyzeMutation.isPending}
                onClick={() => selectedResumeId && handleAnalyze(selectedResumeId)}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {t.analyzeCta}
              </Button>
            </div>
          </div>
          <p className="text-xs text-text-muted">{outLang.resumeHelper}</p>
        </CardContent>
      </Card>

      {analyzeMutation.isPending ? (
        <AiProgressStepper title={t.stepperTitle} steps={t.steps} />
      ) : displayedAnalysis ? (
        <AnalysisResultsGrid analysis={displayedAnalysis} />
      ) : null}
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t.historyTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          {resumesQuery.isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : !resumesQuery.data || resumesQuery.data.length === 0 ? (
            <EmptyState
              icon={FileText}
              title={t.emptyTitle}
              description={t.emptyDesc}
              ctaLabel={t.emptyCta}
              ctaHref="/profile"
            />
          ) : (
            <div className="space-y-2.5">
              {resumesQuery.data.map((item) => (
                <div
                  key={item.resume_id}
                  className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{item.file_name}</p>
                    <p className="font-mono text-xs text-text-secondary">
                      {(item.file_size_bytes / 1024).toFixed(1)} KB ·{" "}
                      {new Date(item.created_at).toLocaleDateString(dateLocale)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {typeof item.latest_ats_score === "number" ? (
                      <Badge variant="success" className="font-mono">
                        ATS {item.latest_ats_score}/100
                      </Badge>
                    ) : null}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setActiveTab("analyze");
                        setSelectedResumeId(item.resume_id);
                        setActiveAnalysis(null);
                      }}
                    >
                      {t.viewAgain}
                    </Button>
                    <Button
                      size="sm"
                      disabled={analyzeMutation.isPending}
                      onClick={() => {
                        setActiveTab("analyze");
                        setSelectedResumeId(item.resume_id);
                        void handleAnalyze(item.resume_id);
                      }}
                    >
                      {t.analyzeBtn}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <UpgradePaywallModal
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        reason={paywallReason}
      />
    </div>
  );
}
