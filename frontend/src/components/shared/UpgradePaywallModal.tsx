"use client";

import { CheckCircle2, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCommonDict, useI18n } from "@/lib/i18n";

interface UpgradePaywallModalProps {
  open: boolean;
  onClose: () => void;
  reason?: string;
}

export function UpgradePaywallModal({
  open,
  onClose,
  reason,
}: UpgradePaywallModalProps) {
  const { locale } = useI18n();
  const t = getCommonDict(locale).paywall;

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/60 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl">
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

        <div className="mt-5 rounded-xl border border-primary/20 bg-primary-soft p-4">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-3xl font-bold text-foreground">
              {locale === "vi" ? "99.000" : "99,000"}
            </span>
            <span className="text-sm font-medium text-text-secondary">{t.perMonth}</span>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-foreground">
            {t.perks.map((perk) => (
              <li key={perk} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <Button asChild className="w-full" size="lg">
            <Link href="/billing?gateway=vnpay">{t.upgradeNow}</Link>
          </Button>
          <Button type="button" variant="ghost" onClick={onClose} className="w-full">
            {t.later}
          </Button>
        </div>
      </div>
    </div>
  );
}
