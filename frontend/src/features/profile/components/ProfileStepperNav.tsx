"use client";

import { CheckCircle2, CircleDot, Lock, SkipForward } from "lucide-react";
import { getProfileDict, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { StepVisualStatus } from "../hooks/use-profile-wizard";
import type { ProfileStepId } from "../schemas";

export interface StepStatusItem {
  id: ProfileStepId;
  index: number;
  weight: number;
  earned: number;
  complete: boolean;
  skipped: boolean;
  hasPartial: boolean;
  locked: boolean;
  hasUnsavedChanges: boolean;
  status: StepVisualStatus;
}

interface ProfileStepperNavProps {
  steps: StepStatusItem[];
  activeStep: ProfileStepId;
  onSelectStep: (stepId: ProfileStepId) => void;
}

export function ProfileStepperNav({
  steps,
  activeStep,
  onSelectStep,
}: ProfileStepperNavProps) {
  const { locale } = useI18n();
  const t = getProfileDict(locale);

  return (
    <div
      role="tablist"
      aria-label={t.pageTitle}
      className="flex min-w-0 gap-2 overflow-x-auto pb-2"
    >
      {steps.map((step) => {
        const isActive = step.id === activeStep;
        const label = t.tabs[step.id];
        const statusLabel = t.wizard.statuses[step.status];
        const missingPts = Math.max(0, step.weight - step.earned);

        return (
          <button
            key={step.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-disabled={step.locked}
            onClick={() => onSelectStep(step.id)}
            className={cn(
              "flex min-w-[156px] flex-1 flex-col gap-1 rounded-xl border px-3 py-2.5 text-left transition-all",
              isActive
                ? "border-primary bg-primary-soft/80 ring-2 ring-primary/25"
                : step.locked
                  ? "cursor-not-allowed border-border bg-surface-muted/40 opacity-65 hover:border-warning/50"
                  : step.skipped
                    ? "border-warning/40 bg-warning/5 hover:border-warning"
                    : "border-border bg-surface hover:border-primary/40 hover:bg-surface-muted/40",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold">
                {step.complete && !isActive ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                ) : step.locked ? (
                  <Lock className="h-3.5 w-3.5 text-text-muted" />
                ) : step.skipped && !isActive ? (
                  <SkipForward className="h-3.5 w-3.5 text-warning" />
                ) : isActive || step.hasPartial ? (
                  <CircleDot className="h-3.5 w-3.5 text-primary" />
                ) : (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full border border-border text-[10px] text-text-secondary">
                    {step.index + 1}
                  </span>
                )}
                <span className={isActive ? "text-primary" : "text-text-secondary"}>
                  {t.wizard.stepPrefix} {step.index + 1}
                </span>
              </span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                  step.complete
                    ? "bg-success/15 text-success"
                    : missingPts > 0 && !step.locked
                      ? "bg-warning/15 text-warning"
                      : "bg-surface-muted text-text-secondary",
                )}
              >
                {step.earned}/{step.weight}%
              </span>
            </div>

            <span
              className={cn(
                "truncate text-xs font-semibold",
                isActive ? "text-primary" : "text-foreground",
              )}
            >
              {label}
            </span>

            <span
              className={cn(
                "flex items-center gap-1 text-[10px] font-medium",
                step.status === "completed"
                  ? "text-success"
                  : step.status === "active"
                    ? "text-primary"
                    : step.status === "skipped"
                      ? "text-warning"
                      : "text-text-muted",
              )}
            >
              <span>{statusLabel}</span>
              {step.hasUnsavedChanges ? (
                <span className="text-warning">· {t.wizard.unsavedBadge}</span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
