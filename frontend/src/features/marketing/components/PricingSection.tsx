"use client";

import { CheckCircle2, Sparkles, Zap } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getMarketingDict, useI18n } from "@/lib/i18n";

export function PricingSection() {
  const { locale } = useI18n();
  const t = getMarketingDict(locale).pricing;

  return (
    <section id="pricing" className="border-t border-border py-16">
      <div className="mb-10 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
          {t.heading}
        </h2>
        <p className="mt-2 text-sm text-text-secondary">{t.subheading}</p>
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-3">
        <Card className="flex flex-col justify-between">
          <div>
            <CardHeader>
              <CardTitle className="text-lg">{t.freeTitle}</CardTitle>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="font-mono text-3xl font-bold">0</span>
                <span className="text-sm text-text-secondary">{t.freePerMonth}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2.5 text-sm text-text-secondary">
                {t.freeFeatures.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </div>
          <CardContent className="pt-0">
            <Button variant="outline" className="w-full" asChild>
              <Link href="/register">{t.freeCta}</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between border-warning/40">
          <div>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-1.5 text-lg">
                  <Zap className="h-4 w-4 text-warning" />
                  {t.jobHuntTitle}
                </CardTitle>
                <Badge variant="warning">{t.jobHuntBadge}</Badge>
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="font-mono text-3xl font-bold text-foreground">
                  {locale === "vi" ? "49.000" : "49,000"}
                </span>
                <span className="text-sm text-text-secondary">{t.jobHuntDuration}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2.5 text-sm text-foreground">
                {t.jobHuntFeatures.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </div>
          <CardContent className="pt-0">
            <Button variant="outline" className="w-full" asChild>
              <Link href="/register">{t.jobHuntCta}</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between border-primary shadow-md">
          <div>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg">{t.premiumTitle}</CardTitle>
                <Badge variant="ai" className="gap-1">
                  <Sparkles className="h-3 w-3" />
                  {t.popular}
                </Badge>
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="font-mono text-3xl font-bold text-primary">
                  {locale === "vi" ? "99.000" : "99,000"}
                </span>
                <span className="text-sm text-text-secondary">{t.perMonth}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2.5 text-sm text-foreground">
                {t.premiumFeatures.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </div>
          <CardContent className="pt-0">
            <Button className="w-full" asChild>
              <Link href="/register">{t.premiumCta}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
