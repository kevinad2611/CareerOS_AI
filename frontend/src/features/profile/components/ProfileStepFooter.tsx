"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Save, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getProfileDict, useI18n } from "@/lib/i18n";

interface ProfileStepFooterProps {
  stepIndex: number;
  totalSteps: number;
  isSaving: boolean;
  isDirty: boolean;
  isFreeEditMode: boolean;
  onBack: () => void;
  onSkip: () => void;
  onSaveOnly: () => void;
  onSaveAndContinue: () => void;
}

export function ProfileStepFooter({
  stepIndex,
  totalSteps,
  isSaving,
  isDirty,
  isFreeEditMode,
  onBack,
  onSkip,
  onSaveOnly,
  onSaveAndContinue,
}: ProfileStepFooterProps) {
  const { locale } = useI18n();
  const w = getProfileDict(locale).wizard;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === totalSteps - 1;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border pt-4">
      <div className="flex items-center gap-2">
        {!isFirst ? (
          <Button type="button" variant="outline" size="sm" onClick={onBack} disabled={isSaving}>
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            {w.backBtn}
          </Button>
        ) : null}
        {!isFirst && !isLast ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onSkip}
            disabled={isSaving}
            className="text-text-secondary hover:text-foreground"
          >
            <SkipForward className="mr-1.5 h-3.5 w-3.5" />
            {w.skipBtn}
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {isFreeEditMode && !isLast && isDirty ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSaveOnly}
            disabled={isSaving}
          >
            {isSaving ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-1.5 h-4 w-4" />
            )}
            {w.saveOnlyBtn}
          </Button>
        ) : null}

        <Button type="button" onClick={onSaveAndContinue} disabled={isSaving}>
          {isSaving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : isLast ? (
            <CheckCircle2 className="mr-2 h-4 w-4" />
          ) : null}
          <span>{isLast ? w.finishBtn : w.saveContinueBtn}</span>
          {!isSaving && !isLast ? <ArrowRight className="ml-2 h-4 w-4" /> : null}
        </Button>
      </div>
    </div>
  );
}
