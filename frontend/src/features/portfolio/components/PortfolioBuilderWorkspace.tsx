"use client";

import {
  Check,
  Copy,
  ExternalLink,
  FileDown,
  Globe,
  Monitor,
  QrCode,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AiProgressStepper } from "@/components/shared/AiProgressStepper";
import { EmptyState } from "@/components/shared/EmptyState";
import { OutputLanguageSelector } from "@/components/shared/OutputLanguageSelector";
import { QuotaBanner } from "@/components/shared/QuotaBanner";
import { UpgradePaywallModal } from "@/components/shared/UpgradePaywallModal";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserProfileQuery } from "@/features/profile/hooks/use-profile";
import { useSubscriptionStatusQuery } from "@/features/subscription/hooks/use-subscription";
import { ApiClientError } from "@/lib/api-client";
import { getCommonDict, getPortfolioDict, useI18n, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useGeneratePortfolioMutation, usePortfoliosQuery } from "../hooks/use-portfolio";
import {
  generatePortfolioInputSchema,
  PORTFOLIO_TEMPLATES,
  type PortfolioTemplate,
} from "../schemas";
import { PortfolioRenderer } from "./PortfolioRenderer";
import { QrCodeDialog } from "./QrCodeDialog";

export function PortfolioBuilderWorkspace() {
  const { locale } = useI18n();
  const t = getPortfolioDict(locale);
  const outLang = getCommonDict(locale).outputLanguage;

  const profileQuery = useUserProfileQuery();
  const subQuery = useSubscriptionStatusQuery();
  const portfoliosQuery = usePortfoliosQuery();
  const generateMutation = useGeneratePortfolioMutation();

  const [template, setTemplate] = useState<PortfolioTemplate>("engineer");
  const [slug, setSlug] = useState("");
  const [outputLanguage, setOutputLanguage] = useState<Locale>(locale);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setOutputLanguage(locale);
  }, [locale]);

  const activePortfolio = generateMutation.data ?? portfoliosQuery.data?.[0] ?? null;

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = generatePortfolioInputSchema.safeParse({ template, slug });
    if (!parsed.success) {
      setFormError(t.invalidSlug);
      return;
    }

    try {
      const created = await generateMutation.mutateAsync({
        template: parsed.data.template,
        slug: parsed.data.slug,
        language: outputLanguage,
      });
      setSlug(created.slug);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        setPaywallOpen(true);
      }
    }
  }

  async function handleCopyUrl() {
    if (!activePortfolio) return;
    await navigator.clipboard.writeText(activePortfolio.portfolio_url);
    setCopied(true);
    toast.success(t.copiedToast);
    window.setTimeout(() => setCopied(false), 2000);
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

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t.configCardTitle}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleGenerate} className="space-y-5">
                {formError ? <Alert variant="error">{formError}</Alert> : null}

                <div className="grid gap-3 sm:grid-cols-2">
                  {PORTFOLIO_TEMPLATES.map((tpl) => {
                    const selected = template === tpl.id;
                    const localizedTpl = t.templates[tpl.id];
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setTemplate(tpl.id)}
                        className={cn(
                          "rounded-xl border p-3.5 text-left transition-all",
                          selected
                            ? "border-primary bg-primary-soft ring-2 ring-primary/30"
                            : "border-border bg-surface hover:border-primary/40",
                        )}
                      >
                        <span className={cn("mb-2 block h-2 w-10 rounded-full", tpl.accent)} />
                        <p className="text-sm font-semibold text-foreground">{localizedTpl.name}</p>
                        <p className="mt-1 text-xs text-text-secondary">{localizedTpl.summary}</p>
                      </button>
                    );
                  })}
                </div>

                <OutputLanguageSelector
                  id="portfolio-output-language"
                  label={outLang.portfolioLabel}
                  helperText={outLang.portfolioHelper}
                  value={outputLanguage}
                  onChange={setOutputLanguage}
                  disabled={generateMutation.isPending}
                />

                <div className="space-y-1.5">
                  <Label htmlFor="portfolio-slug">{t.slugLabel}</Label>
                  <div className="flex items-center">
                    <span className="flex h-10 items-center rounded-l-md border border-r-0 border-border bg-surface-muted px-3 font-mono text-xs text-text-secondary">
                      careeros.ai/p/
                    </span>
                    <Input
                      id="portfolio-slug"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder={t.slugPlaceholder}
                      className="rounded-l-none font-mono"
                    />
                  </div>
                  <p className="text-xs text-text-muted">{t.slugHelper}</p>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={generateMutation.isPending}>
                  <Sparkles className="mr-2 h-4 w-4" />
                  {activePortfolio ? t.submitUpdate : t.submitCreate}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-7">
          {generateMutation.isPending ? (
            <AiProgressStepper title={t.stepperTitle} steps={t.steps} />
          ) : portfoliosQuery.isLoading ? (
            <Skeleton className="h-96 w-full" />
          ) : !activePortfolio ? (
            <EmptyState
              icon={Globe}
              title={t.emptyTitle}
              description={t.emptyDesc}
              ctaLabel={t.emptyCta}
              ctaHref="/profile"
            />
          ) : (
            <>
              <Card>
                <CardContent className="flex flex-wrap items-center justify-between gap-2 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="ai" className="font-mono uppercase">
                      {activePortfolio.content.language ?? "vi"}
                    </Badge>
                    <Button size="sm" variant="outline" onClick={handleCopyUrl}>
                      {copied ? <Check className="mr-1.5 h-4 w-4 text-success" /> : <Copy className="mr-1.5 h-4 w-4" />}
                      {t.copyUrl}
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <a href={`/p/${activePortfolio.slug}`} target="_blank" rel="noreferrer">
                        <ExternalLink className="mr-1.5 h-4 w-4" />
                        {t.openPublicPage}
                      </a>
                    </Button>
                    {activePortfolio.pdf_url ? (
                      <Button size="sm" variant="outline" asChild>
                        <a href={activePortfolio.pdf_url} target="_blank" rel="noreferrer">
                          <FileDown className="mr-1.5 h-4 w-4" />
                          {t.downloadPdf}
                        </a>
                      </Button>
                    ) : null}
                    {activePortfolio.qr_url ? (
                      <Button size="sm" variant="outline" onClick={() => setQrOpen(true)}>
                        <QrCode className="mr-1.5 h-4 w-4" />
                        {t.qrCode}
                      </Button>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1 rounded-lg border border-border p-1">
                    <button
                      type="button"
                      onClick={() => setPreviewMode("desktop")}
                      className={cn(
                        "rounded-md p-1.5",
                        previewMode === "desktop" ? "bg-primary text-white" : "text-text-secondary",
                      )}
                      aria-label={t.desktopView}
                    >
                      <Monitor className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode("mobile")}
                      className={cn(
                        "rounded-md p-1.5",
                        previewMode === "mobile" ? "bg-primary text-white" : "text-text-secondary",
                      )}
                      aria-label={t.mobileView}
                    >
                      <Smartphone className="h-4 w-4" />
                    </button>
                  </div>
                </CardContent>
              </Card>

              <div className={cn("mx-auto transition-all", previewMode === "mobile" ? "max-w-[390px]" : "w-full")}>
                <PortfolioRenderer
                  fullName={profileQuery.data?.full_name ?? activePortfolio.slug}
                  location={profileQuery.data?.location}
                  linkedinUrl={profileQuery.data?.linkedin_url}
                  githubUrl={profileQuery.data?.github_url}
                  template={activePortfolio.template}
                  content={activePortfolio.content}
                  language={activePortfolio.content.language ?? "vi"}
                  pdfUrl={activePortfolio.pdf_url}
                  experiences={profileQuery.data?.experiences ?? []}
                  certifications={profileQuery.data?.certifications ?? []}
                />
              </div>

              {activePortfolio.qr_url ? (
                <QrCodeDialog
                  open={qrOpen}
                  onClose={() => setQrOpen(false)}
                  qrUrl={activePortfolio.qr_url}
                  portfolioUrl={activePortfolio.portfolio_url}
                  slug={activePortfolio.slug}
                />
              ) : null}
            </>
          )}
        </div>
      </div>

      <UpgradePaywallModal open={paywallOpen} onClose={() => setPaywallOpen(false)} />
    </div>
  );
}
