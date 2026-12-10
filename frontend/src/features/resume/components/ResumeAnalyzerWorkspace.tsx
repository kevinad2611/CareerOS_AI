"use client";

import { FileText, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { AiProgressStepper } from "@/components/shared/AiProgressStepper";
import { EmptyState } from "@/components/shared/EmptyState";
import { OutputLanguageSelector } from "@/components/shared/OutputLanguageSelector";
import { QuotaBanner } from "@/components/shared/QuotaBanner";
import { UpgradePaywallModal } from "@/components/shared/UpgradePaywallModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useSubscriptionStatusQuery } from "@/features/subscription/hooks/use-subscription";
import { ApiClientError } from "@/lib/api-client";
import { getCommonDict, getResumeDict, useI18n, type Locale } from "@/lib/i18n";
import {
  useAnalyzeResumeMutation,
  useResumeDetailQuery,
  useResumesQuery,
  useUploadResumeMutation,
} from "../hooks/use-resume";
import type { ResumeAnalysis } from "../schemas";
import { AnalysisResultsGrid } from "./AnalysisResultsGrid";
import { ResumeUploadDropzone } from "./ResumeUploadDropzone";

export function ResumeAnalyzerWorkspace() {
  const { locale } = useI18n();
  const t = getResumeDict(locale);
  const outLang = getCommonDict(locale).outputLanguage;
  const dateLocale = locale === "vi" ? "vi-VN" : "en-US";

  const resumesQuery = useResumesQuery();
  const subQuery = useSubscriptionStatusQuery();
  const uploadMutation = useUploadResumeMutation();
  const analyzeMutation = useAnalyzeResumeMutation();

  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);
  const [targetRole, setTargetRole] = useState("");
  const [outputLanguage, setOutputLanguage] = useState<Locale>(locale);
  const [activeAnalysis, setActiveAnalysis] = useState<ResumeAnalysis | null>(null);
  const [paywallOpen, setPaywallOpen] = useState(false);

  useEffect(() => {
    setOutputLanguage(locale);
  }, [locale]);

  const detailQuery = useResumeDetailQuery(selectedResumeId);
  const displayedAnalysis = activeAnalysis ?? detailQuery.data?.latest_analysis ?? null;

  async function handleFileSelected(file: File) {
    try {
      const uploaded = await uploadMutation.mutateAsync(file);
      setSelectedResumeId(uploaded.resume_id);
      setActiveAnalysis(null);
    } catch {
      // Handled by useUploadResumeMutation onError toast.
    }
  }

  async function handleAnalyze(resumeId: string) {
    try {
      const result = await analyzeMutation.mutateAsync({
        resume_id: resumeId,
        target_role: targetRole.trim() || undefined,
        language: outputLanguage,
      });
      setActiveAnalysis(result);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        setPaywallOpen(true);
      }
    }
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

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t.uploadCardTitle}</CardTitle>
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

      <UpgradePaywallModal open={paywallOpen} onClose={() => setPaywallOpen(false)} />
    </div>
  );
}
