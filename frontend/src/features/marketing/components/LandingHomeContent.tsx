"use client";

import { ArrowRight, Compass, FileText, Globe, Sparkles, Upload } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getMarketingDict, useI18n } from "@/lib/i18n";
import { HeroPreviewCard } from "./HeroPreviewCard";
import { LandingNavbar } from "./LandingNavbar";
import { PricingSection } from "./PricingSection";
import { TargetRolesTabs } from "./TargetRolesTabs";

const STEP_ICONS = [Upload, FileText, Compass, Globe] as const;

export function LandingHomeContent() {
  const { locale } = useI18n();
  const t = getMarketingDict(locale);

  useEffect(() => {
    document.title =
      locale === "vi"
        ? "CareerOS AI — Nền tảng AI Phát triển Sự nghiệp Đa ngành"
        : "CareerOS AI — Cross-Industry AI Career Platform";
  }, [locale]);

  return (
    <div className="min-h-screen bg-background">
      <LandingNavbar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="grid items-center gap-10 py-14 lg:grid-cols-12 lg:py-20">
          <div className="min-w-0 space-y-6 lg:col-span-7">
            <Badge
              variant="ai"
              className="max-w-full shrink gap-1.5 whitespace-normal break-words px-3 py-1 text-left leading-snug"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>{t.hero.badge}</span>
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight text-foreground lg:text-5xl">
              {t.hero.title}
            </h1>
            <p className="max-w-2xl text-base text-text-secondary">{t.hero.subtitle}</p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/register">
                  {t.hero.primaryCta}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a href="#pricing">{t.hero.secondaryCta}</a>
              </Button>
            </div>
            <p className="text-xs text-text-muted">{t.hero.footnote}</p>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <HeroPreviewCard />
          </div>
        </section>

        <section id="features" className="border-t border-border py-14">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {t.steps.map((item, idx) => {
              const Icon = STEP_ICONS[idx] ?? Sparkles;
              return (
                <Card key={item.step}>
                  <CardHeader className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-text-muted">
                        {locale === "vi" ? "BƯỚC" : "STEP"} {item.step}
                      </span>
                    </div>
                    <CardTitle className="text-base">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-text-secondary">{item.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <TargetRolesTabs />
        <PricingSection />
      </main>

      <footer className="border-t border-border bg-surface py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-text-secondary sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {t.footer.copyright}</p>
          <div className="flex gap-5">
            <Link href="/login" className="hover:text-foreground">
              {t.footer.login}
            </Link>
            <Link href="/register" className="hover:text-foreground">
              {t.footer.register}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
