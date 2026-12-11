"use client";

import { CheckSquare, FilePenLine, Square } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCareerDict, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { localizeRoadmapMilestone } from "../roadmap-i18n";
import type { CareerRoadmap } from "../schemas";

interface RoadmapTimelineTabProps {
  roadmap: CareerRoadmap;
  taxonomyBreadcrumb?: string | null;
  isToggling: boolean;
  onToggleMilestone: (index: number, completed: boolean) => void;
  onDraftDeliverable: (index: number) => void;
}

export function RoadmapTimelineTab({
  roadmap,
  taxonomyBreadcrumb,
  isToggling,
  onToggleMilestone,
  onDraftDeliverable,
}: RoadmapTimelineTabProps) {
  const { locale, isVi } = useI18n();
  const t = getCareerDict(locale).roadmapTab;

  const quarters = [
    { id: "Q1", label: isVi ? "Q1 · Tháng 1 – 3" : "Q1 · Months 1 – 3" },
    { id: "Q2", label: isVi ? "Q2 · Tháng 4 – 6" : "Q2 · Months 4 – 6" },
    { id: "Q3", label: isVi ? "Q3 · Tháng 7 – 9" : "Q3 · Months 7 – 9" },
    { id: "Q4", label: isVi ? "Q4 · Tháng 10 – 12" : "Q4 · Months 10 – 12" },
  ] as const;

  const completedCount = roadmap.roadmap.filter((m) => m.completed).length;
  const totalCount = roadmap.roadmap.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-2.5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {roadmap.current_role} → {roadmap.target_role}
              </p>
              {taxonomyBreadcrumb ? (
                <Badge variant="outline" className="mt-1 text-[11px]">
                  {taxonomyBreadcrumb}
                </Badge>
              ) : null}
              <p className="mt-1 text-xs text-text-secondary">
                {isVi
                  ? `${totalCount} hành động cụ thể trong 12 tháng · Mô hình AI: ${roadmap.model_used}`
                  : `${totalCount} concrete actions across 12 months · Model: ${roadmap.model_used}`}
              </p>
            </div>
            <Badge variant="default" className="font-mono">
              {t.progressLabel(completedCount, totalCount)} ({progressPct}%)
            </Badge>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progressPct}%` }} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        {quarters.map((quarter) => {
          const items = roadmap.roadmap
            .map((item, idx) => ({ item, idx }))
            .filter(({ item }) => item.quarter === quarter.id);

          return (
            <Card key={quarter.id}>
              <CardHeader className="border-b border-border pb-3">
                <CardTitle className="text-base">{quarter.label}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-4">
                {items.map(({ item, idx }) => {
                  const localized = localizeRoadmapMilestone(item, locale);
                  return (
                    <div
                      key={`${quarter.id}-${item.month}-${idx}`}
                      className={cn(
                        "rounded-lg border p-3.5 transition-colors",
                        item.completed ? "border-success/30 bg-success/5" : "border-border bg-surface",
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          disabled={isToggling}
                          onClick={() => onToggleMilestone(idx, !item.completed)}
                          className="mt-0.5 text-primary hover:opacity-80 disabled:opacity-50"
                          aria-label={`${t.markDone} ${t.monthLabel(item.month)}`}
                        >
                          {item.completed ? (
                            <CheckSquare className="h-5 w-5 text-success" />
                          ) : (
                            <Square className="h-5 w-5 text-text-muted" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className="shrink-0 whitespace-nowrap font-mono text-[11px]"
                            >
                              {t.monthLabel(item.month)}
                            </Badge>
                            <h4
                              className={cn(
                                "text-sm font-semibold",
                                item.completed && "text-text-secondary line-through",
                              )}
                            >
                              {localized.title}
                            </h4>
                          </div>
                          <p className="text-xs leading-relaxed text-text-secondary">
                            {localized.action}
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                            <p className="text-xs font-medium text-foreground">
                              {t.deliverableLabel}{" "}
                              <span className="font-normal text-text-secondary">
                                {localized.deliverable}
                              </span>
                            </p>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-7 shrink-0 px-2.5 text-[11px]"
                              onClick={() => onDraftDeliverable(idx)}
                            >
                              <FilePenLine className="mr-1 h-3 w-3 text-primary" />
                              {t.draftBtn}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
