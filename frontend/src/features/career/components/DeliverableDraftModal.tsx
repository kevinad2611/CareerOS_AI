"use client";

import { Check, CheckCircle2, Copy, Download, FilePenLine, Loader2, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { OutputLanguageSelector } from "@/components/shared/OutputLanguageSelector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApiClientError } from "@/lib/api-client";
import { getCareerDict, useI18n, type Locale } from "@/lib/i18n";
import { useDraftDeliverableMutation } from "../hooks/use-career";
import { localizeRoadmapMilestone } from "../roadmap-i18n";
import type { DeliverableDraftResponse, RoadmapMilestone } from "../schemas";

interface DeliverableDraftModalProps {
  open: boolean;
  roadmapId: string;
  milestoneIndex: number;
  milestone: RoadmapMilestone | null;
  onClose: () => void;
  onQuotaExceeded: () => void;
}

export function DeliverableDraftModal({
  open,
  roadmapId,
  milestoneIndex,
  milestone,
  onClose,
  onQuotaExceeded,
}: DeliverableDraftModalProps) {
  const { locale } = useI18n();
  const dict = getCareerDict(locale);
  const t = dict.draftModal;

  const draftMutation = useDraftDeliverableMutation();
  const [language, setLanguage] = useState<Locale>(locale);
  const [draft, setDraft] = useState<DeliverableDraftResponse | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLanguage(locale);
  }, [locale]);

  useEffect(() => {
    setDraft(null);
  }, [milestoneIndex, open]);

  if (!open || !milestone) {
    return null;
  }

  const localized = localizeRoadmapMilestone(milestone, locale);

  async function handleGenerate() {
    try {
      const res = await draftMutation.mutateAsync({
        roadmap_id: roadmapId,
        index: milestoneIndex,
        language,
      });
      setDraft(res);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        onQuotaExceeded();
      }
    }
  }

  async function handleCopy() {
    if (!draft) return;
    await navigator.clipboard.writeText(draft.markdown_content);
    setCopied(true);
    toast.success(t.copiedToast);
    window.setTimeout(() => setCopied(false), 2000);
  }

  function handleDownload() {
    if (!draft) return;
    const blob = new Blob([draft.markdown_content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `deliverable-${draft.quarter.toLowerCase()}-m${draft.month}-${draft.language}.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-border p-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="ai" className="font-mono">
                {milestone.quarter} · {dict.roadmapTab.monthLabel(milestone.month)}
              </Badge>
              <span className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                <FilePenLine className="h-4 w-4 text-primary" />
                {t.title}
              </span>
            </div>
            <p className="text-sm font-semibold text-foreground">{localized.title}</p>
            <p className="text-xs text-text-secondary">
              {dict.roadmapTab.deliverableLabel} {localized.deliverable}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-text-muted hover:bg-surface-muted hover:text-foreground"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="grid gap-4 rounded-xl border border-border bg-surface-muted/40 p-4 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <OutputLanguageSelector
                id="draft-deliverable-lang"
                label={t.languageLabel}
                value={language}
                onChange={setLanguage}
                disabled={draftMutation.isPending}
              />
            </div>
            <div className="flex items-end sm:col-span-5">
              <Button
                type="button"
                className="w-full"
                disabled={draftMutation.isPending}
                onClick={() => void handleGenerate()}
              >
                {draftMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t.generating}
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    {t.generateCta}
                  </>
                )}
              </Button>
            </div>
          </div>

          {draft ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-foreground">{draft.document_title}</h3>
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => void handleCopy()}>
                    {copied ? (
                      <Check className="mr-1.5 h-3.5 w-3.5 text-success" />
                    ) : (
                      <Copy className="mr-1.5 h-3.5 w-3.5" />
                    )}
                    {t.copyMarkdown}
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleDownload}>
                    <Download className="mr-1.5 h-3.5 w-3.5" />
                    {t.downloadMd}
                  </Button>
                </div>
              </div>

              <p className="rounded-lg border border-primary/20 bg-primary-soft/40 p-3.5 text-sm leading-relaxed text-foreground">
                {draft.executive_summary}
              </p>

              <div className="space-y-4">
                {draft.sections.map((sec, idx) => (
                  <div key={idx} className="space-y-1.5 rounded-lg border border-border p-4">
                    <h4 className="text-sm font-bold text-foreground">{sec.heading}</h4>
                    <p className="whitespace-pre-line text-xs leading-relaxed text-text-secondary">
                      {sec.content}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 rounded-lg border border-border bg-surface-muted/30 p-4">
                <h4 className="text-sm font-bold text-foreground">{t.checklistTitle}</h4>
                <ul className="space-y-1.5">
                  {draft.action_checklist.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-text-secondary">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p className="py-6 text-center text-xs text-text-muted">{t.subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
}
