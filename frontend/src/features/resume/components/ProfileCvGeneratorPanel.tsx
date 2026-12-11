"use client";

import { FileCheck2, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AiProgressStepper } from "@/components/shared/AiProgressStepper";
import { OutputLanguageSelector } from "@/components/shared/OutputLanguageSelector";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProfileResponse } from "@/features/profile/schemas";
import { getTaxonomyBreadcrumb } from "@/features/profile/taxonomy";
import { ApiClientError } from "@/lib/api-client";
import { getResumeDict, useI18n, type Locale } from "@/lib/i18n";
import { useGenerateResumeFromProfileMutation } from "../hooks/use-resume";
import type { ResumeGenerateFromProfileResponse } from "../schemas";
import { AtsCvPreviewCard } from "./AtsCvPreviewCard";

interface ProfileCvGeneratorPanelProps {
  profile: ProfileResponse | undefined;
  isProfileLoading: boolean;
  isScoring: boolean;
  onScoreGeneratedCv: (resumeId: string, language: Locale) => void;
  onQuotaExceeded: () => void;
}

export function ProfileCvGeneratorPanel({
  profile,
  isProfileLoading,
  isScoring,
  onScoreGeneratedCv,
  onQuotaExceeded,
}: ProfileCvGeneratorPanelProps) {
  const { locale } = useI18n();
  const t = getResumeDict(locale);
  const g = t.generator;

  const generateMutation = useGenerateResumeFromProfileMutation();

  const [targetRole, setTargetRole] = useState("");
  const [outputLanguage, setOutputLanguage] = useState<Locale>(locale);
  const [includeAvatar, setIncludeAvatar] = useState(false);
  const [generated, setGenerated] = useState<ResumeGenerateFromProfileResponse | null>(null);

  useEffect(() => {
    setOutputLanguage(locale);
  }, [locale]);

  useEffect(() => {
    if (profile?.target_role && !targetRole) {
      setTargetRole(profile.target_role);
    }
  }, [profile?.target_role, targetRole]);

  const expCount = profile?.experiences.length ?? 0;
  const eduCount = profile?.educations.length ?? 0;
  const skillCount = profile?.skills.length ?? 0;
  const certCount = profile?.certifications.length ?? 0;
  const hasAnyFacts = Boolean(
    expCount > 0 || eduCount > 0 || skillCount > 0 || (profile?.bio && profile.bio.trim()),
  );
  const taxonomyBreadcrumb = getTaxonomyBreadcrumb(
    profile?.industry_group_code,
    profile?.industry_sector_code,
    profile?.specialization_code,
    locale,
  );

  async function handleGenerate() {
    try {
      const res = await generateMutation.mutateAsync({
        target_role: targetRole.trim() || undefined,
        language: outputLanguage,
        include_avatar: includeAvatar,
      });
      setGenerated(res);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        onQuotaExceeded();
      }
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <FileCheck2 className="h-5 w-5 text-primary" />
              {g.cardTitle}
            </CardTitle>
            <Link href="/profile" className="text-xs font-semibold text-primary hover:underline">
              {g.editProfileLink}
            </Link>
          </div>
          <p className="text-xs text-text-secondary">{g.cardSubtitle}</p>
        </CardHeader>
        <CardContent className="space-y-5">
          {isProfileLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <div className="space-y-2.5 rounded-xl border border-border bg-surface-muted/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <ShieldCheck className="h-4 w-4 text-success" />
                  {g.factsTitle}
                </span>
                {taxonomyBreadcrumb ? (
                  <Badge variant="outline" className="max-w-full truncate text-[11px]">
                    {taxonomyBreadcrumb}
                  </Badge>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant={expCount > 0 ? "success" : "outline"}>{g.expCount(expCount)}</Badge>
                <Badge variant={eduCount > 0 ? "success" : "outline"}>{g.eduCount(eduCount)}</Badge>
                <Badge variant={skillCount > 0 ? "success" : "outline"}>
                  {g.skillCount(skillCount)}
                </Badge>
                <Badge variant={certCount > 0 ? "success" : "outline"}>
                  {g.certCount(certCount)}
                </Badge>
              </div>
              <p className="text-[11px] text-text-muted">{g.emptySectionsNote}</p>
            </div>
          )}

          {!isProfileLoading && !hasAnyFacts ? (
            <Alert variant="warning">{g.insufficientProfile}</Alert>
          ) : null}

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="space-y-1.5 lg:col-span-5">
              <Label htmlFor="gen-cv-target-role">{t.targetRoleLabel}</Label>
              <Input
                id="gen-cv-target-role"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder={t.targetRolePlaceholder}
              />
            </div>

            <div className="lg:col-span-4">
              <OutputLanguageSelector
                id="gen-cv-language"
                label={g.outputLangLabel}
                value={outputLanguage}
                onChange={setOutputLanguage}
                disabled={generateMutation.isPending}
              />
            </div>

            <div className="flex items-end lg:col-span-3">
              <Button
                type="button"
                className="w-full"
                disabled={!hasAnyFacts || generateMutation.isPending}
                onClick={handleGenerate}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {g.generateCta}
              </Button>
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border p-3 text-xs">
            <input
              type="checkbox"
              checked={includeAvatar}
              onChange={(e) => setIncludeAvatar(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-border accent-primary"
            />
            <span className="space-y-0.5">
              <span className="block font-medium text-foreground">{g.avatarToggleLabel}</span>
              <span className="block text-text-muted">{g.avatarToggleHint}</span>
            </span>
          </label>
        </CardContent>
      </Card>

      {generateMutation.isPending ? (
        <AiProgressStepper title={g.stepperTitle} steps={g.steps} />
      ) : generated ? (
        <AtsCvPreviewCard
          result={generated}
          avatarUrl={profile?.avatar_url}
          isScoring={isScoring}
          onScoreNow={onScoreGeneratedCv}
        />
      ) : null}
    </div>
  );
}
