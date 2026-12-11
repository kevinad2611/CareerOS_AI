"use client";

import { AlertTriangle, Check, CheckCircle2, Copy, FileSearch, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AiProgressStepper } from "@/components/shared/AiProgressStepper";
import { OutputLanguageSelector } from "@/components/shared/OutputLanguageSelector";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiClientError } from "@/lib/api-client";
import { getResumeDict, useI18n, type Locale } from "@/lib/i18n";
import { useMatchResumeJdMutation } from "../hooks/use-resume";
import type { ResumeJDMatchResponse, ResumeListItem } from "../schemas";

interface JobMatchPanelProps {
  resumes: ResumeListItem[];
  onQuotaExceeded: () => void;
}

export function JobMatchPanel({ resumes, onQuotaExceeded }: JobMatchPanelProps) {
  const { locale } = useI18n();
  const t = getResumeDict(locale).jdMatch;

  const matchMutation = useMatchResumeJdMutation();
  const [selectedResumeId, setSelectedResumeId] = useState(resumes[0]?.resume_id ?? "");
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [language, setLanguage] = useState<Locale>(locale);
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<ResumeJDMatchResponse | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    setLanguage(locale);
  }, [locale]);

  useEffect(() => {
    if (!selectedResumeId && resumes[0]) {
      setSelectedResumeId(resumes[0].resume_id);
    }
  }, [resumes, selectedResumeId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (!selectedResumeId) {
      setFormError(t.noResumeNotice);
      return;
    }
    if (jobDescription.trim().length < 40) {
      setFormError(t.jdTooShort);
      return;
    }

    try {
      const res = await matchMutation.mutateAsync({
        resume_id: selectedResumeId,
        job_title: jobTitle.trim() || undefined,
        job_description: jobDescription.trim(),
        language,
      });
      setResult(res);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        onQuotaExceeded();
      }
    }
  }

  async function handleCopyRewrite(idx: number, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    toast.success(t.copiedToast);
    window.setTimeout(() => setCopiedIdx(null), 2000);
  }

  const scoreTone = result
    ? result.match_score >= 75
      ? "text-success"
      : result.match_score >= 55
        ? "text-warning"
        : "text-error"
    : "text-foreground";

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileSearch className="h-5 w-5 text-primary" />
            {t.cardTitle}
          </CardTitle>
          <p className="text-xs text-text-secondary">{t.cardSubtitle}</p>
        </CardHeader>
        <CardContent>
          {resumes.length === 0 ? (
            <Alert variant="warning">{t.noResumeNotice}</Alert>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError ? <Alert variant="error">{formError}</Alert> : null}

              <div className="grid gap-4 lg:grid-cols-12">
                <div className="space-y-1.5 lg:col-span-6">
                  <Label htmlFor="jd-resume-select">{t.selectResumeLabel}</Label>
                  <select
                    id="jd-resume-select"
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {resumes.map((r) => (
                      <option key={r.resume_id} value={r.resume_id}>
                        {r.file_name}
                        {typeof r.latest_ats_score === "number"
                          ? ` (ATS ${r.latest_ats_score}/100)`
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 lg:col-span-6">
                  <Label htmlFor="jd-job-title">{t.jobTitleLabel}</Label>
                  <Input
                    id="jd-job-title"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder={t.jobTitlePlaceholder}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="jd-textarea">{t.jdLabel} *</Label>
                <textarea
                  id="jd-textarea"
                  rows={6}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder={t.jdPlaceholder}
                  className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <div className="grid gap-4 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <OutputLanguageSelector
                    id="jd-match-language"
                    label={t.languageLabel}
                    value={language}
                    onChange={setLanguage}
                    disabled={matchMutation.isPending}
                  />
                </div>
                <div className="flex items-end lg:col-span-5">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={matchMutation.isPending}
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    {t.submitCta}
                  </Button>
                </div>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {matchMutation.isPending ? (
        <AiProgressStepper title={t.stepperTitle} steps={t.steps} />
      ) : result ? (
        <div className="space-y-5">
          <Card>
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  {t.scoreTitle} · {result.file_name}
                </p>
                <p className="text-sm leading-relaxed text-foreground">{result.summary}</p>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <p className={`font-mono text-4xl font-extrabold ${scoreTone}`}>
                  {result.match_score}%
                </p>
                <Badge variant="outline" className="mt-1 font-mono text-[10px]">
                  {result.model_used} · {(result.latency_ms / 1000).toFixed(1)}s
                </Badge>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-5 md:grid-cols-2">
            <Card className="border-success/30">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-success">
                  <CheckCircle2 className="h-4 w-4" />
                  {t.matchedKeywords} ({result.matched_keywords.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {result.matched_keywords.map((kw) => (
                  <Badge key={kw} variant="success">
                    {kw}
                  </Badge>
                ))}
              </CardContent>
            </Card>

            <Card className="border-error/30">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-error">
                  <AlertTriangle className="h-4 w-4" />
                  {t.missingKeywords} ({result.missing_keywords.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {result.missing_keywords.map((kw) => (
                  <Badge key={kw} variant="error">
                    {kw}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t.rewritesTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.rewrite_suggestions.map((item, idx) => (
                <div key={idx} className="space-y-2.5 rounded-xl border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="ai">{item.section}</Badge>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 px-2.5 text-[11px]"
                      onClick={() => void handleCopyRewrite(idx, item.suggested_rewrite)}
                    >
                      {copiedIdx === idx ? (
                        <Check className="mr-1 h-3 w-3 text-success" />
                      ) : (
                        <Copy className="mr-1 h-3 w-3" />
                      )}
                      {t.copyBtn}
                    </Button>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg bg-surface-muted/60 p-3">
                      <p className="mb-1 text-[11px] font-semibold text-text-muted">
                        {t.currentLabel}
                      </p>
                      <p className="text-xs leading-relaxed text-text-secondary">
                        {item.current_excerpt}
                      </p>
                    </div>
                    <div className="rounded-lg border border-success/30 bg-success/5 p-3">
                      <p className="mb-1 text-[11px] font-semibold text-success">
                        {t.suggestedLabel}
                      </p>
                      <p className="text-xs leading-relaxed text-foreground">
                        {item.suggested_rewrite}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-text-secondary">
                    <span className="font-semibold text-foreground">{t.reasonLabel}</span>{" "}
                    {item.reason}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
