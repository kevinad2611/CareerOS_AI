"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ResumeAnalysis } from "../schemas";

interface AtsScoreCardProps {
  analysis: ResumeAnalysis;
}

function getScoreVisual(score: number): { stroke: string; badge: "success" | "warning" | "error"; label: string } {
  if (score >= 80) {
    return { stroke: "stroke-success", badge: "success", label: "ATS Tối ưu" };
  }
  if (score >= 60) {
    return { stroke: "stroke-warning", badge: "warning", label: "Cần tinh chỉnh" };
  }
  return { stroke: "stroke-error", badge: "error", label: "Cần cải thiện mạnh" };
}

export function AtsScoreCard({ analysis }: AtsScoreCardProps) {
  const [copied, setCopied] = useState(false);
  const visual = getScoreVisual(analysis.ats_score);
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (analysis.ats_score / 100) * circumference;

  const breakdownItems = [
    { label: "Keywords", value: analysis.score_breakdown.keywords },
    { label: "Formatting", value: analysis.score_breakdown.formatting },
    { label: "Impact", value: analysis.score_breakdown.impact },
    { label: "Completeness", value: analysis.score_breakdown.completeness },
  ];

  async function handleCopySummary() {
    await navigator.clipboard.writeText(analysis.summary);
    setCopied(true);
    toast.success("Đã sao chép Resume Summary!");
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card>
      <CardContent className="grid gap-6 p-6 lg:grid-cols-12">
        <div className="flex flex-col items-center gap-4 lg:col-span-5 lg:border-r lg:border-border lg:pr-6">
          <div className="relative flex h-32 w-32 items-center justify-center">
            <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                strokeWidth="10"
                className="stroke-surface-muted"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className={visual.stroke}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-mono text-3xl font-bold text-foreground">
                {analysis.ats_score}
              </span>
              <span className="text-[11px] text-text-muted">/ 100 ATS</span>
            </div>
          </div>

          <Badge variant={visual.badge}>{visual.label}</Badge>

          <div className="w-full space-y-2">
            {breakdownItems.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-text-secondary">{item.label}</span>
                  <span className="font-mono font-semibold text-foreground">
                    {item.value}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">
                AI Resume Summary
              </h2>
              <Button variant="ghost" size="sm" onClick={handleCopySummary}>
                {copied ? (
                  <Check className="mr-1.5 h-4 w-4 text-success" />
                ) : (
                  <Copy className="mr-1.5 h-4 w-4" />
                )}
                {copied ? "Đã chép" : "Sao chép"}
              </Button>
            </div>
            <p className="text-sm leading-relaxed text-text-secondary">
              {analysis.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs text-text-muted">
            <Badge variant="outline" className="font-mono">
              Model: {analysis.model_used}
            </Badge>
            {analysis.latency_ms > 0 ? (
              <Badge variant="outline" className="font-mono">
                {(analysis.latency_ms / 1000).toFixed(2)}s
              </Badge>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
