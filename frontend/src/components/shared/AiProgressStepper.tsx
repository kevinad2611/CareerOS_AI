"use client";

import { CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface AiProgressStepperProps {
  title: string;
  steps: readonly string[];
  estimatedHint?: string;
}

export function AiProgressStepper({
  title,
  steps,
  estimatedHint = "Thường mất 4–8 giây",
}: AiProgressStepperProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 2200);
    return () => window.clearInterval(timer);
  }, [steps.length]);

  return (
    <Card className="border-ai-accent/30 bg-surface">
      <CardContent className="space-y-5 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ai-accent/10 text-ai-accent">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">{title}</p>
              <p className="text-xs text-text-secondary">{estimatedHint}</p>
            </div>
          </div>
          <Loader2 className="h-5 w-5 animate-spin text-ai-accent" />
        </div>

        <ol className="space-y-2.5">
          {steps.map((step, index) => {
            const isDone = index < activeIndex;
            const isCurrent = index === activeIndex;
            return (
              <li
                key={step}
                className={cn(
                  "flex items-center gap-2.5 text-sm",
                  isDone && "text-success",
                  isCurrent && "font-medium text-foreground",
                  !isDone && !isCurrent && "text-text-muted",
                )}
              >
                {isDone ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : isCurrent ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />
                ) : (
                  <span className="h-4 w-4 shrink-0 rounded-full border border-border" />
                )}
                <span>{step}</span>
              </li>
            );
          })}
        </ol>

        <div className="grid gap-3 pt-2 md:grid-cols-2">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </CardContent>
    </Card>
  );
}
