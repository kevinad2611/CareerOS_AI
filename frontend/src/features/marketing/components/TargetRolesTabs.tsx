"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getMarketingDict, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function TargetRolesTabs() {
  const { locale } = useI18n();
  const t = getMarketingDict(locale).roles;
  const [selectedId, setSelectedId] = useState<string>(t.items[0].id);
  const current = t.items.find((r) => r.id === selectedId) ?? t.items[0];

  return (
    <section id="roles" className="py-16">
      <div className="mb-8 space-y-2">
        <h2 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
          {t.heading}
        </h2>
        <p className="text-sm text-text-secondary">{t.subheading}</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-3">
        {t.items.map((role) => (
          <button
            key={role.id}
            type="button"
            onClick={() => setSelectedId(role.id)}
            className={cn(
              "min-h-[42px] whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              selectedId === role.id
                ? "bg-primary text-white"
                : "border border-border bg-surface text-text-secondary hover:text-foreground",
            )}
          >
            {role.label}
          </button>
        ))}
      </div>

      <Card className="mt-4">
        <CardContent className="grid gap-6 p-6 md:grid-cols-2">
          <div className="space-y-3">
            <Badge variant="outline">{current.label}</Badge>
            <h3 className="text-lg font-semibold text-foreground">{t.challengeTitle}</h3>
            <p className="text-sm text-text-secondary">{current.challenge}</p>
          </div>
          <div className="space-y-3">
            <Badge variant="ai">{current.template}</Badge>
            <h3 className="text-lg font-semibold text-foreground">{t.outcomeTitle}</h3>
            <p className="text-sm text-text-secondary">{current.outcome}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {current.certs.map((cert) => (
                <Badge key={cert} variant="default" className="font-mono">
                  {cert}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
