import { CheckCircle2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SCORE_METRICS = [
  { label: "ATS Keywords", value: 88 },
  { label: "Formatting & Clarity", value: 92 },
  { label: "Quantified Impact", value: 80 },
] as const;

const MINI_ROADMAP = [
  "Q1 · Linux Hardening & AWS IAM Labs",
  "Q2 · Chứng chỉ AWS Solutions Architect",
  "Q3 · Terraform Guardrails & SIEM Project",
  "Q4 · Mock Interview & Portfolio Publish",
] as const;

export function HeroPreviewCard() {
  return (
    <Card className="border-border shadow-md">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
        <div>
          <p className="text-xs font-medium text-text-secondary">Live AI Analysis Preview</p>
          <CardTitle className="mt-1 text-base">
            IT Support → Cloud Security Engineer
          </CardTitle>
        </div>
        <Badge variant="success" className="font-mono text-sm">
          ATS 86/100
        </Badge>
      </CardHeader>

      <CardContent className="space-y-5 pt-5">
        <div className="space-y-2.5">
          {SCORE_METRICS.map((metric) => (
            <div key={metric.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-text-secondary">{metric.label}</span>
                <span className="font-mono font-semibold text-foreground">
                  {metric.value}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${metric.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-border bg-surface-muted/60 p-4">
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-ai-accent">
            <Sparkles className="h-3.5 w-3.5" />
            12-Month Career Roadmap (12+ Actions)
          </div>
          <ul className="space-y-2 text-xs text-foreground">
            {MINI_ROADMAP.map((step) => (
              <li key={step} className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
