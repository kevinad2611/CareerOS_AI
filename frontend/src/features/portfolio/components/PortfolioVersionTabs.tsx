"use client";

import { CheckCircle2, CircleDashed, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getPortfolioDict, useI18n, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { PortfolioItem } from "../schemas";

interface PortfolioVersionTabsProps {
  selectedLang: Locale;
  onSelectLang: (lang: Locale) => void;
  viPortfolio: PortfolioItem | null;
  enPortfolio: PortfolioItem | null;
  allowBilingual?: boolean;
  disabled?: boolean;
}

export function PortfolioVersionTabs({
  selectedLang,
  onSelectLang,
  viPortfolio,
  enPortfolio,
  allowBilingual = false,
  disabled = false,
}: PortfolioVersionTabsProps) {
  const { locale, isVi } = useI18n();
  const vt = getPortfolioDict(locale).versionTabs;

  const tabs: Array<{
    lang: Locale;
    flag: string;
    title: string;
    subtitle: string;
    item: PortfolioItem | null;
    otherExists: boolean;
  }> = [
    {
      lang: "vi",
      flag: "🇻🇳",
      title: vt.viTitle,
      subtitle: vt.viSubtitle,
      item: viPortfolio,
      otherExists: Boolean(enPortfolio),
    },
    {
      lang: "en",
      flag: "🇬🇧",
      title: vt.enTitle,
      subtitle: vt.enSubtitle,
      item: enPortfolio,
      otherExists: Boolean(viPortfolio),
    },
  ];

  return (
    <div
      className="grid gap-3 sm:grid-cols-2"
      role="tablist"
      aria-label={isVi ? "Phiên bản ngôn ngữ Portfolio" : "Portfolio language versions"}
    >
      {tabs.map((tab) => {
        const isActive = selectedLang === tab.lang;
        const lockedSecondVersion = !tab.item && tab.otherExists && !allowBilingual;
        return (
          <button
            key={tab.lang}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={disabled}
            onClick={() => onSelectLang(tab.lang)}
            className={cn(
              "flex flex-col gap-1.5 rounded-xl border p-4 text-left transition-all",
              isActive
                ? "border-primary bg-primary-soft/70 ring-2 ring-primary/25 shadow-sm"
                : "border-border bg-surface hover:border-primary/40",
              disabled ? "cursor-not-allowed opacity-60" : "",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                <span aria-hidden="true">{tab.flag}</span>
                {tab.title}
              </span>
              {tab.item ? (
                <Badge variant="success" className="gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  {vt.published}
                </Badge>
              ) : lockedSecondVersion ? (
                <Badge variant="ai" className="gap-1">
                  <Lock className="h-3 w-3" />
                  {isVi ? "Premium Tháng" : "Monthly Premium"}
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1 text-text-muted">
                  <CircleDashed className="h-3 w-3" />
                  {vt.notCreated}
                </Badge>
              )}
            </div>
            <p className="text-xs text-text-secondary">{tab.subtitle}</p>
            {tab.item ? (
              <p className="truncate font-mono text-[11px] text-primary">/p/{tab.item.slug}</p>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
