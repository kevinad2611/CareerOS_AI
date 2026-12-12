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
import { getPortfolioDict, useI18n, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useGeneratePortfolioMutation, usePortfoliosQuery } from "../hooks/use-portfolio";
import {
  generatePortfolioInputSchema,
  PORTFOLIO_TEMPLATES,
  type PortfolioItem,
  type PortfolioTemplate,
} from "../schemas";
import { PortfolioProPanel } from "./PortfolioProPanel";
import { PortfolioRenderer } from "./PortfolioRenderer";
import { PortfolioVersionTabs } from "./PortfolioVersionTabs";
import { QrCodeDialog } from "./QrCodeDialog";

function resolvePortfolioLang(item: PortfolioItem): Locale {
  return item.language ?? item.content.language ?? "vi";
}

export function PortfolioBuilderWorkspace() {
  const { locale } = useI18n();
  const t = getPortfolioDict(locale);

  const profileQuery = useUserProfileQuery();
  const subQuery = useSubscriptionStatusQuery();
  const portfoliosQuery = usePortfoliosQuery();
  const generateMutation = useGeneratePortfolioMutation();

  const [selectedLang, setSelectedLang] = useState<Locale>(locale);
  const [template, setTemplate] = useState<PortfolioTemplate>("engineer");
  const [slug, setSlug] = useState("");
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallReason, setPaywallReason] = useState<string | undefined>(undefined);
  const [paywallMonthlyOnly, setPaywallMonthlyOnly] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const entitlements = subQuery.data?.entitlements;
  const allowBilingual = Boolean(entitlements?.bilingual_portfolio);
  const hasCustomDomain = Boolean(entitlements?.custom_domain);
  const hasAnalytics = Boolean(entitlements?.portfolio_analytics);

  const allPortfolios = portfoliosQuery.data ?? [];
  const mutatedItem = generateMutation.data ?? null;

  const viPortfolio =
    (mutatedItem && resolvePortfolioLang(mutatedItem) === "vi" ? mutatedItem : null) ??
    allPortfolios.find((item) => resolvePortfolioLang(item) === "vi") ??
    null;
  const enPortfolio =
    (mutatedItem && resolvePortfolioLang(mutatedItem) === "en" ? mutatedItem : null) ??
    allPortfolios.find((item) => resolvePortfolioLang(item) === "en") ??
    null;

  const activePortfolio = selectedLang === "vi" ? viPortfolio : enPortfolio;

  useEffect(() => {
    setFormError(null);
    if (activePortfolio) {
      setTemplate(activePortfolio.template);
      setSlug(activePortfolio.slug);
    } else {
      setSlug("");
    }
  }, [selectedLang, activePortfolio]);

  const needsLegacySync = Boolean(
    activePortfolio &&
      activePortfolio.content.experiences.length === 0 &&
      (profileQuery.data?.experiences.length ?? 0) > 0,
  );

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
        language: selectedLang,
      });
      setSlug(created.slug);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        setPaywallReason(error.message);
        setPaywallMonthlyOnly(error.code === "FEATURE_REQUIRES_PREMIUM");
        setPaywallOpen(true);
      } else if (error instanceof ApiClientError) {
        setFormError(error.message);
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

  const submitLabel =
    selectedLang === "vi"
      ? activePortfolio
        ? t.submitUpdateVi
        : t.submitCreateVi
      : activePortfolio
        ? t.submitUpdateEn
        : t.submitCreateEn;

  return (
    <div className="space-y-6">
      {subQuery.data ? (
        <QuotaBanner
          plan={subQuery.data.plan}
          remaining={subQuery.data.ai_quota_remaining}
          limit={subQuery.data.ai_quota_limit}
        />
      ) : null}

      <PortfolioVersionTabs
        selectedLang={selectedLang}
        onSelectLang={setSelectedLang}
        viPortfolio={viPortfolio}
        enPortfolio={enPortfolio}
        allowBilingual={allowBilingual}
        disabled={generateMutation.isPending}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t.configCardTitle}</CardTitle>
              <p className="text-xs text-text-secondary">
                {selectedLang === "vi"
                  ? t.versionTabs.activeNoticeVi
                  : t.versionTabs.activeNoticeEn}
              </p>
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
                      placeholder={selectedLang === "vi" ? t.slugPlaceholderVi : t.slugPlaceholderEn}
                      className="rounded-l-none font-mono"
                    />
                  </div>
                  <p className="text-xs text-text-muted">{t.slugHelper}</p>
                </div>

                <Button
                  type="submit"
                  className="h-auto w-full whitespace-normal py-2.5 text-center leading-snug"
                  size="lg"
                  disabled={generateMutation.isPending}
                >
                  <Sparkles className="mr-2 h-4 w-4 shrink-0" />
                  <span>{submitLabel}</span>
                </Button>
              </form>
            </CardContent>
          </Card>

          <PortfolioProPanel
            portfolio={activePortfolio}
            hasCustomDomain={hasCustomDomain}
            hasAnalytics={hasAnalytics}
            onRequirePremium={(reason) => {
              setPaywallReason(reason);
              setPaywallMonthlyOnly(true);
              setPaywallOpen(true);
            }}
          />
        </div>

        <div className="min-w-0 space-y-4 lg:col-span-7">
          {generateMutation.isPending ? (
            <AiProgressStepper title={t.stepperTitle} steps={t.steps} />
          ) : portfoliosQuery.isLoading ? (
            <Skeleton className="h-96 w-full" />
          ) : !activePortfolio ? (
            <EmptyState
              icon={Globe}
              title={selectedLang === "vi" ? t.emptyTitleVi : t.emptyTitleEn}
              description={selectedLang === "vi" ? t.emptyDescVi : t.emptyDescEn}
              ctaLabel={t.emptyCta}
              ctaHref="/profile"
            />
          ) : (
            <>
              {needsLegacySync ? <Alert variant="warning">{t.legacySyncNotice}</Alert> : null}

              <Card>
                <CardContent className="flex flex-wrap items-center justify-between gap-2 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="ai" className="font-mono uppercase">
                      {selectedLang === "vi" ? "🇻🇳 VI" : "🇬🇧 EN"}
                    </Badge>
                    <Button size="sm" variant="outline" onClick={handleCopyUrl}>
                      {copied ? (
                        <Check className="mr-1.5 h-4 w-4 text-success" />
                      ) : (
                        <Copy className="mr-1.5 h-4 w-4" />
                      )}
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
                  avatarUrl={profileQuery.data?.avatar_url}
                  industryGroupCode={profileQuery.data?.industry_group_code}
                  industrySectorCode={profileQuery.data?.industry_sector_code}
                  specializationCode={profileQuery.data?.specialization_code}
                  template={activePortfolio.template}
                  content={activePortfolio.content}
                  language={selectedLang}
                  pdfUrl={activePortfolio.pdf_url}
                  experiences={profileQuery.data?.experiences ?? []}
                  educations={profileQuery.data?.educations ?? []}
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

      <UpgradePaywallModal
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        reason={paywallReason}
        requireMonthlyPremium={paywallMonthlyOnly}
      />
    </div>
  );
}
