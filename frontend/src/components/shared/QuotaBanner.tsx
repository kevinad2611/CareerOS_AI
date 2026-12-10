"use client";

import { AlertTriangle, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getCommonDict, useI18n } from "@/lib/i18n";

interface QuotaBannerProps {
  plan: string;
  remaining: number | null;
  limit: number | null;
}

export function QuotaBanner({ plan, remaining, limit }: QuotaBannerProps) {
  const { locale } = useI18n();
  const t = getCommonDict(locale).quotaBanner;

  if (plan === "premium" || remaining === null || limit === null || remaining > 1) {
    return null;
  }

  const isExhausted = remaining <= 0;

  return (
    <div
      role="status"
      className={
        isExhausted
          ? "flex flex-col gap-3 rounded-xl border border-error/30 bg-error/10 p-4 sm:flex-row sm:items-center sm:justify-between"
          : "flex flex-col gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 sm:flex-row sm:items-center sm:justify-between"
      }
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className={
            isExhausted
              ? "mt-0.5 h-5 w-5 shrink-0 text-error"
              : "mt-0.5 h-5 w-5 shrink-0 text-warning"
          }
        />
        <div className="text-sm">
          <p className="font-semibold text-foreground">
            {isExhausted ? t.exhaustedTitle(limit) : t.lowTitle(remaining, limit)}
          </p>
          <p className="text-text-secondary">{t.subtitle}</p>
        </div>
      </div>
      <Button size="sm" asChild>
        <Link href="/billing">
          <Sparkles className="mr-1.5 h-4 w-4" />
          {t.upgradeCta}
        </Link>
      </Button>
    </div>
  );
}
