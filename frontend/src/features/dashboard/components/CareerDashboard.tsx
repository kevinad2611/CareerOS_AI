"use client";

import {
  CheckCircle2,
  Circle,
  Compass,
  FileText,
  Globe,
  Sparkles,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { QuotaBanner } from "@/components/shared/QuotaBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserProfileQuery } from "@/features/profile/hooks/use-profile";
import { useSubscriptionStatusQuery } from "@/features/subscription/hooks/use-subscription";

export function CareerDashboard() {
  const profileQuery = useUserProfileQuery();
  const subQuery = useSubscriptionStatusQuery();
  const profile = profileQuery.data;
  const sub = subQuery.data;
  const completeness = profile?.completeness_score ?? 0;
  const isPremium = sub?.plan === "premium";
  const quotaRemaining = sub?.ai_quota_remaining ?? 5;
  const quotaLimit = sub?.ai_quota_limit ?? 5;
  const quotaPct = isPremium
    ? 100
    : quotaLimit > 0
      ? Math.round((quotaRemaining / quotaLimit) * 100)
      : 0;

  const checklist = [
    {
      label: "Tải lên CV PDF/DOCX và chấm điểm ATS",
      href: "/resume",
      done: false,
    },
    {
      label: `Hoàn thiện Hồ sơ cá nhân (${completeness}%)`,
      href: "/profile",
      done: completeness >= 60,
    },
    {
      label: "Tạo 12-Month Career Roadmap & Skill Gap",
      href: "/career",
      done: false,
    },
    {
      label: "Xuất bản Portfolio Website + PDF + QR Code",
      href: "/portfolio",
      done: false,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {profileQuery.isLoading ? (
            <Skeleton className="h-8 w-56" />
          ) : (
            <h1 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
              Xin chào{profile?.full_name ? `, ${profile.full_name}` : ""}
            </h1>
          )}
          <p className="mt-1 text-sm text-text-secondary">
            Theo dõi điểm ATS, lộ trình 12 tháng, lượt AI và trạng thái Portfolio của bạn.
          </p>
        </div>
        <Button asChild>
          <Link href="/resume">
            <Upload className="mr-2 h-4 w-4" />
            Phân tích CV mới
          </Link>
        </Button>
      </div>

      {sub ? (
        <QuotaBanner
          plan={sub.plan}
          remaining={sub.ai_quota_remaining}
          limit={sub.ai_quota_limit}
        />
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <p className="text-xs font-medium text-text-secondary">Latest ATS Score</p>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="font-mono text-3xl font-bold text-foreground">--/100</p>
            <Link href="/resume" className="text-xs font-medium text-primary hover:underline">
              Tải CV lên để chấm điểm →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="text-xs font-medium text-text-secondary">AI Quota tháng này</p>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-mono text-3xl font-bold text-foreground">
                {isPremium ? "∞" : `${quotaRemaining}/${quotaLimit}`}
              </p>
              <Badge variant={isPremium ? "ai" : "default"}>
                {isPremium ? "Premium" : "Free Plan"}
              </Badge>
            </div>
            <div className="h-1.5 w-full rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="text-xs font-medium text-text-secondary">Career Roadmap</p>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="font-mono text-3xl font-bold text-foreground">0/12</p>
            <p className="truncate text-xs text-text-secondary">
              {profile?.current_role && profile?.target_role
                ? `${profile.current_role} → ${profile.target_role}`
                : "Chưa khởi tạo lộ trình 12 tháng"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="text-xs font-medium text-text-secondary">Portfolio Status</p>
          </CardHeader>
          <CardContent className="space-y-2">
            <Badge variant="outline">Chưa xuất bản</Badge>
            <div>
              <Link href="/portfolio" className="text-xs font-medium text-primary hover:underline">
                Tạo Portfolio Website + QR →
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-ai-accent" />
            <CardTitle className="text-base">Quick Start Checklist</CardTitle>
          </div>
          <span className="font-mono text-xs text-text-secondary">
            {checklist.filter((c) => c.done).length}/{checklist.length} hoàn tất
          </span>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {checklist.map((step) => (
            <Link
              key={step.label}
              href={step.href}
              className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-colors hover:bg-surface-muted"
            >
              {step.done ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-text-muted" />
              )}
              <span className={step.done ? "text-text-secondary line-through" : "font-medium"}>
                {step.label}
              </span>
            </Link>
          ))}
        </CardContent>
      </Card>

      <section className="grid gap-6 lg:grid-cols-2">
        <EmptyState
          icon={FileText}
          title="Chưa có lịch sử phân tích CV"
          description="Tải lên CV PDF/DOCX để nhận điểm ATS Score và gợi ý cải thiện trong dưới 10 giây."
          ctaLabel="Phân tích CV ngay"
          ctaHref="/resume"
        />
        <EmptyState
          icon={Compass}
          title="Chưa có hành động Career Roadmap"
          description="Khởi tạo lộ trình 12 tháng với tối thiểu 12 hành động cụ thể cho mục tiêu nghề nghiệp."
          ctaLabel="Mở AI Career Coach"
          ctaHref="/career"
        />
      </section>

      <Card className="border-primary/20 bg-primary-soft/50">
        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Globe className="h-5 w-5 text-primary" />
            <p className="text-sm text-foreground">
              Muốn chia sẻ hồ sơ chuyên nghiệp bằng Public URL, PDF A4 và mã QR?
            </p>
          </div>
          <Button size="sm" variant="outline" asChild>
            <Link href="/portfolio">Mở Portfolio Generator</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
