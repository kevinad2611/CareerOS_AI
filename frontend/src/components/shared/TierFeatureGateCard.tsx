"use client";

import { CheckCircle2, Crown, Lock, Sparkles } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface TierFeatureGateCardProps {
  requiredTier: "monthly_premium" | "professional";
  title: string;
  description: string;
  highlights?: string[];
  onUpgradeClick?: () => void;
  compact?: boolean;
  stacked?: boolean;
  className?: string;
}

export function TierFeatureGateCard({
  requiredTier,
  title,
  description,
  highlights,
  onUpgradeClick,
  compact = false,
  stacked = false,
  className,
}: TierFeatureGateCardProps) {
  const { isVi } = useI18n();
  const isPro = requiredTier === "professional";

  const tierBadge = isPro
    ? isVi
      ? "Gói Professional · 299.000 VNĐ/30 ngày"
      : "Professional · 299,000 VND/30d"
    : isVi
      ? "Gói Premium Tháng · 99.000 VNĐ/30 ngày"
      : "Monthly Premium · 99,000 VND/30d";

  const ctaLabel = isPro
    ? isVi
      ? "Nâng cấp Professional (299k)"
      : "Upgrade to Professional (299k)"
    : isVi
      ? "Nâng cấp Premium Tháng (99k)"
      : "Upgrade to Monthly Premium (99k)";

  return (
    <Card
      className={cn(
        isPro
          ? "border-ai-accent/40 bg-ai-soft/40"
          : "border-primary/30 bg-primary-soft/40",
        className,
      )}
    >
      <CardContent className={cn("min-w-0", compact ? "p-4" : "p-6")}>
        <div
          className={cn(
            "flex min-w-0 flex-col gap-4",
            !stacked && "md:flex-row md:items-start md:justify-between",
          )}
        >
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="ai" className="gap-1">
                {isPro ? <Crown className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                {tierBadge}
              </Badge>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-text-muted">
                <Lock className="h-3 w-3" />
                {isVi ? "Tính năng theo gói" : "Plan-gated feature"}
              </span>
            </div>
            <h3 className={cn("font-bold text-foreground", compact ? "text-sm" : "text-base")}>
              {title}
            </h3>
            <p className="text-xs leading-relaxed text-text-secondary">{description}</p>
            {highlights && highlights.length > 0 ? (
              <ul className="space-y-1 pt-1 text-xs text-foreground">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="shrink-0">
            {onUpgradeClick ? (
              <Button
                type="button"
                size={compact ? "sm" : "default"}
                onClick={onUpgradeClick}
              >
                {ctaLabel}
              </Button>
            ) : (
              <Button asChild size={compact ? "sm" : "default"}>
                <Link href={`/billing?tier=${requiredTier}`}>{ctaLabel}</Link>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
