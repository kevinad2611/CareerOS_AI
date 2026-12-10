"use client";

import { Sparkles } from "lucide-react";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { getMarketingDict, useI18n } from "@/lib/i18n";

export function LandingNavbar() {
  const { locale } = useI18n();
  const t = getMarketingDict(locale).navbar;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-2 text-base font-bold text-foreground">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          CareerOS AI
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-text-secondary md:flex">
          <a href="#features" className="hover:text-foreground">
            {t.features}
          </a>
          <a href="#roles" className="hover:text-foreground">
            {t.roles}
          </a>
          <a href="#pricing" className="hover:text-foreground">
            {t.pricing}
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
            <Link href="/login">{t.login}</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/register">{t.startFree}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
