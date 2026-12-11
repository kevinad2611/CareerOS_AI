"use client";

import { CheckCircle2, Crown, Sparkles, X, Zap } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCommonDict, useI18n } from "@/lib/i18n";

export type RequiredUpgradeTier = "any" | "monthly_premium" | "professional";

interface UpgradePaywallModalProps {
  open: boolean;
  onClose: () => void;
  reason?: string;
  requireMonthlyPremium?: boolean;
  requiredTier?: RequiredUpgradeTier;
}

export function UpgradePaywallModal({
  open,
  onClose,
  reason,
  requireMonthlyPremium = false,
  requiredTier,
}: UpgradePaywallModalProps) {
  const { locale } = useI18n();
  const t = getCommonDict(locale).paywall;

  if (!open) {
    return null;
  }

  const effectiveTier: RequiredUpgradeTier =
    requiredTier ?? (requireMonthlyPremium ? "monthly_premium" : "any");

  const showJobHunt = effectiveTier === "any";
  const showPremium = effectiveTier === "any" || effectiveTier === "monthly_premium";
  const showPro = true;

  const gridCols = showJobHunt
    ? "mt-5 grid gap-4 md:grid-cols-3"
    : showPremium
      ? "mt-5 grid gap-4 sm:grid-cols-2"
      : "mt-5 grid gap-4";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/60 p-4 backdrop-blur-sm"
    >
      <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md p-1.5 text-text-muted hover:bg-surface-muted hover:text-foreground"
          aria-label={t.closeLabel}
        >
          <X className="h-4 w-4" />
        </button>

        <Badge variant="ai" className="gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          {t.badge}
        </Badge>
        <h2 id="paywall-title" className="mt-3 text-xl font-bold text-foreground">
          {t.title}
        </h2>
        <p className="mt-1.5 text-sm text-text-secondary">
          {reason ?? t.defaultReason}
        </p>

        <div className={gridCols}>
          {showJobHunt ? (
            <div className="flex flex-col justify-between rounded-xl border border-border bg-surface-muted/40 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                    <Zap className="h-4 w-4 text-warning" />
                    {t.jobHuntTitle}
                  </p>
                  <Badge variant="warning">{t.jobHuntBadge}</Badge>
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="font-mono text-2xl font-bold text-foreground">
                    {t.jobHuntPrice}
                  </span>
                  <span className="text-xs font-medium text-text-secondary">
                    {t.jobHuntDuration}
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-xs text-foreground">
                  {t.jobHuntPerks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button asChild variant="outline" className="mt-4 w-full">
                <Link href="/billing?tier=job_hunt_pass">{t.jobHuntCta}</Link>
              </Button>
            </div>
          ) : null}

          {showPremium ? (
            <div className="flex flex-col justify-between rounded-xl border border-primary/40 bg-primary-soft p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-foreground">{t.premiumTitle}</p>
                  <Badge variant="ai">{t.premiumBadge}</Badge>
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="font-mono text-2xl font-bold text-primary">
                    {t.premiumPrice}
                  </span>
                  <span className="text-xs font-medium text-text-secondary">
                    {t.perMonth}
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-xs text-foreground">
                  {t.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button asChild className="mt-4 w-full">
                <Link href="/billing?tier=monthly_premium">{t.upgradeNow}</Link>
              </Button>
            </div>
          ) : null}

          {showPro ? (
            <div className="flex flex-col justify-between rounded-xl border border-ai-accent/40 bg-ai-soft/60 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                    <Crown className="h-4 w-4 text-ai-accent" />
                    {t.proTitle}
                  </p>
                  <Badge variant="ai">{t.proBadge}</Badge>
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="font-mono text-2xl font-bold text-ai-accent">
                    {t.proPrice}
                  </span>
                  <span className="text-xs font-medium text-text-secondary">
                    {t.perMonth}
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-xs text-foreground">
                  {t.proPerks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                asChild
                variant={effectiveTier === "professional" ? "default" : "outline"}
                className="mt-4 w-full"
              >
                <Link href="/billing?tier=professional">{t.proCta}</Link>
              </Button>
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            {t.later}
          </Button>
        </div>
      </div>
    </div>
  );
}
