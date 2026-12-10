"use client";

import { Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCareerDict, useI18n } from "@/lib/i18n";
import type { CertificationSuggestion } from "../schemas";

interface CertificationsTabProps {
  certifications: CertificationSuggestion[];
}

export function CertificationsTab({ certifications }: CertificationsTabProps) {
  const { locale } = useI18n();
  const t = getCareerDict(locale).certsTab;

  if (certifications.length === 0) {
    return <p className="text-sm text-text-secondary">{t.emptyDesc}</p>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {certifications.map((cert) => (
        <Card key={`${cert.name}-${cert.issuer}`}>
          <CardHeader className="space-y-2 pb-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Award className="h-5 w-5" />
              </span>
              <div className="flex gap-1.5">
                {cert.target_quarter ? (
                  <Badge variant="default" className="font-mono">
                    {cert.target_quarter}
                  </Badge>
                ) : null}
                <Badge variant="outline" className="uppercase">
                  {cert.priority}
                </Badge>
              </div>
            </div>
            <CardTitle className="text-base">{cert.name}</CardTitle>
            <p className="text-xs font-medium text-text-secondary">
              {t.issuer} {cert.issuer}
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-xs leading-relaxed text-text-secondary">{cert.reason}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
