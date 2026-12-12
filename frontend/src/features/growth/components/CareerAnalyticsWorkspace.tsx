"use client";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Crown,
  Download,
  Lock,
  Plus,
  Target,
  Trash2,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { TierFeatureGateCard } from "@/components/shared/TierFeatureGateCard";
import {
  UpgradePaywallModal,
  type RequiredUpgradeTier,
} from "@/components/shared/UpgradePaywallModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useSubscriptionStatusQuery } from "@/features/subscription/hooks/use-subscription";
import { ApiClientError } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import {
  useAnalyticsOverviewQuery,
  useCreateGoalMutation,
  useDeleteGoalMutation,
  useUpdateGoalMutation,
} from "../hooks";
import type { GoalCategory } from "../schemas";

export function CareerAnalyticsWorkspace() {
  const { isVi } = useI18n();
  const subQuery = useSubscriptionStatusQuery();
  const overviewQuery = useAnalyticsOverviewQuery();
  const createGoal = useCreateGoalMutation();
  const updateGoal = useUpdateGoalMutation();
  const deleteGoal = useDeleteGoalMutation();

  const [goalTitle, setGoalTitle] = useState("");
  const [goalCategory, setGoalCategory] = useState<GoalCategory>("promotion");
  const [goalMetric, setGoalMetric] = useState("");
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallReason, setPaywallReason] = useState<string | undefined>(undefined);
  const [paywallTier, setPaywallTier] = useState<RequiredUpgradeTier>("monthly_premium");

  const canFullAnalytics = subQuery.data?.entitlements?.career_analytics_full ?? false;
  const canExecReport = subQuery.data?.entitlements?.executive_career_report ?? false;

  if (overviewQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const data = overviewQuery.data;
  if (!data) return null;

  const maxSessions = Math.max(1, ...data.monthly_series.map((p) => p.sessions));

  const healthPillars = [
    { label: isVi ? "Chất lượng CV (ATS)" : "Resume ATS", value: data.health_breakdown.resume },
    { label: isVi ? "Kỹ năng & Hồ sơ" : "Skills & Profile", value: data.health_breakdown.skills },
    { label: isVi ? "Chứng chỉ chuyên môn" : "Certifications", value: data.health_breakdown.certifications },
    { label: isVi ? "Sẵn sàng phỏng vấn" : "Interview Readiness", value: data.health_breakdown.interview_readiness },
    { label: isVi ? "Tiến độ lộ trình 12T" : "Roadmap Progress", value: data.health_breakdown.career_progress },
  ];

  const successPillars = data.success_breakdown
    ? [
        { label: isVi ? "Tăng trưởng thu nhập" : "Income Growth", value: data.success_breakdown.income_growth },
        { label: isVi ? "Sẵn sàng thăng tiến" : "Promotion Readiness", value: data.success_breakdown.promotion_readiness },
        { label: isVi ? "Thành tựu học tập" : "Learning Achievement", value: data.success_breakdown.learning_achievement },
        { label: isVi ? "Hiệu suất phỏng vấn" : "Interview Success", value: data.success_breakdown.interview_success },
      ]
    : [];
  const effectiveFullAnalytics = canFullAnalytics && !data.analytics_full_locked;

  async function handleAddGoal(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (goalTitle.trim().length < 3) return;
    if (!canFullAnalytics) {
      setPaywallTier("monthly_premium");
      setPaywallReason(
        isVi
          ? "Quản lý Mục tiêu Sự nghiệp (Career Goals) yêu cầu Gói Premium Tháng (99.000 VNĐ/30 ngày)."
          : "Career Goals tracking requires Monthly Premium (99k VND/30d).",
      );
      setPaywallOpen(true);
      return;
    }
    try {
      await createGoal.mutateAsync({
        title: goalTitle.trim(),
        category: goalCategory,
        target_metric: goalMetric.trim() || undefined,
        progress_pct: 10,
      });
      setGoalTitle("");
      setGoalMetric("");
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        setPaywallTier("monthly_premium");
        setPaywallReason(error.message);
        setPaywallOpen(true);
      }
    }
  }

  function handleExportExecutiveReport() {
    if (!canExecReport) {
      setPaywallTier("professional");
      setPaywallReason(
        isVi
          ? "Xuất Báo cáo Executive Career Analytics (.md) là quyền lợi riêng của Gói Professional (299.000 VNĐ/30 ngày)."
          : "Exporting the Executive Career Analytics Report (.md) requires the Professional plan (299k VND/30d).",
      );
      setPaywallOpen(true);
      return;
    }
    if (!data) return;
    const lines = [
      `# CareerOS AI — ${isVi ? "Báo cáo Executive Career Analytics" : "Executive Career Analytics Report"}`,
      `Generated: ${new Date(data.calculated_at).toISOString()}`,
      "",
      `## 1. ${isVi ? "Chỉ số Tổng hợp" : "Executive KPI Summary"}`,
      `- **Career Health Score:** ${data.health_score}/100`,
      `- **Career Success Score:** ${data.success_score ?? 0}/100`,
      `- **North Star Monthly Growth Sessions:** ${data.monthly_growth_sessions}`,
      "",
      `## 2. ${isVi ? "Chi tiết 5 trụ cột Career Health" : "Career Health Pillars"}`,
      ...healthPillars.map((p) => `- ${p.label}: **${p.value}/100**`),
      "",
      `## 3. ${isVi ? "Chi tiết 4 trụ cột Career Success" : "Career Success Pillars"}`,
      ...successPillars.map((p) => `- ${p.label}: **${p.value}/100**`),
      "",
      `## 4. ${isVi ? "Cảnh báo & Hành động Ưu tiên" : "Proactive Career Alerts"}`,
      ...(data.alerts.length > 0
        ? data.alerts.map((a) => `- [${a.severity.toUpperCase()}] ${isVi ? a.title_vi : a.title_en}: ${isVi ? a.description_vi : a.description_en}`)
        : [`- ${isVi ? "Không có cảnh báo tồn đọng." : "No open alerts."}`]),
      "",
      `## 5. ${isVi ? "Mục tiêu Sự nghiệp (Career Goals)" : "Active Career Goals"}`,
      ...(data.goals.length > 0
        ? data.goals.map((g) => `- [${g.category}] ${g.title} (${g.progress_pct}%)${g.target_metric ? ` — ${g.target_metric}` : ""}`)
        : [`- ${isVi ? "Chưa thiết lập mục tiêu." : "No goals configured yet."}`]),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `CareerOS_Executive_Analytics_${new Date().toISOString().slice(0, 7)}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
          <Badge variant={canExecReport ? "ai" : canFullAnalytics ? "default" : "outline"}>
            {canExecReport
              ? "Professional · Executive Analytics"
              : canFullAnalytics
                ? "Premium Tháng · Full Analytics"
                : isVi
                  ? "Chế độ Xem trước (Health Score)"
                  : "Preview Mode (Health Score)"}
          </Badge>
          <span>
            {canExecReport
              ? isVi
                ? "Đầy đủ chỉ số vận hành, kết quả, cảnh báo, mục tiêu & xuất báo cáo Executive."
                : "Full operational, outcome, alerts, goals & executive export unlocked."
              : canFullAnalytics
                ? isVi
                  ? "Đầy đủ Health Score, Success Score, Alerts & Career Goals."
                  : "Full Health Score, Success Score, Alerts & Career Goals unlocked."
                : isVi
                  ? "Gói Miễn phí / Săn việc xem được Career Health Score & Phiên tăng trưởng hàng tháng."
                  : "Free / Job-Hunt Pass includes Career Health Score & North Star Sessions preview."}
          </span>
        </div>
        <Button
          type="button"
          size="sm"
          variant={canExecReport ? "default" : "outline"}
          onClick={handleExportExecutiveReport}
          className="gap-1.5"
        >
          {canExecReport ? (
            <Download className="h-3.5 w-3.5" />
          ) : (
            <Lock className="h-3.5 w-3.5 text-ai-accent" />
          )}
          {isVi ? "Xuất Báo cáo Executive (.md)" : "Export Executive Report (.md)"}
          {!canExecReport ? (
            <Badge variant="ai" className="ml-1 gap-0.5 text-[10px]">
              <Crown className="h-2.5 w-2.5" />
              Pro
            </Badge>
          ) : null}
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-primary/30 bg-primary-soft/30">
          <CardContent className="p-5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-text-secondary">
              <Activity className="h-4 w-4 text-primary" />
              {isVi ? "Career Health Score (Vận hành)" : "Career Health Score (Operational)"}
            </p>
            <p className="mt-2 font-mono text-4xl font-bold text-primary">
              {data.health_score}
              <span className="text-lg text-text-secondary">/100</span>
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              {isVi ? "Tổng hợp 5 trụ cột hồ sơ, CV, phỏng vấn & lộ trình" : "5-pillar operational career readiness"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-ai-accent/30">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-medium text-text-secondary">
                <Trophy className="h-4 w-4 text-ai-accent" />
                {isVi ? "Career Success Score (Kết quả)" : "Career Success Score (Outcomes)"}
              </p>
              {!effectiveFullAnalytics ? <Badge variant="ai">Premium</Badge> : null}
            </div>
            {effectiveFullAnalytics && typeof data.success_score === "number" ? (
              <>
                <p className="mt-2 font-mono text-4xl font-bold text-foreground">
                  {data.success_score}
                  <span className="text-lg text-text-secondary">/100</span>
                </p>
                <p className="mt-1 text-xs text-text-secondary">
                  {isVi ? "Thu nhập, thăng tiến, học tập & phỏng vấn" : "Income, promotion, learning & interviews"}
                </p>
              </>
            ) : (
              <p className="mt-3 text-xs text-text-secondary">
                {isVi
                  ? "Nâng cấp Premium Tháng (99k) để mở khóa Career Success Score, Cảnh báo & Mục tiêu."
                  : "Upgrade to Monthly Premium (99k) to unlock Career Success Score, Alerts & Goals."}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-text-secondary">
              {isVi ? "North Star: Phiên tăng trưởng tháng này" : "North Star: Monthly Growth Sessions"}
            </p>
            <p className="mt-2 font-mono text-4xl font-bold text-foreground">
              {data.monthly_growth_sessions}
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              {isVi ? "Mục tiêu gắn kết: ≥ 3 phiên/tháng" : "Engagement target: ≥ 3 sessions/month"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {isVi ? "Chi tiết 5 trụ cột Career Health" : "5-Pillar Career Health Breakdown"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {healthPillars.map((p) => (
              <div key={p.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-foreground">{p.label}</span>
                  <span className="font-mono font-semibold">{p.value}/100</span>
                </div>
                <div className="h-2 rounded-full bg-surface-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${p.value}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {effectiveFullAnalytics ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {isVi ? "Chi tiết 4 trụ cột Career Success" : "4-Pillar Career Success Breakdown"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {successPillars.map((p) => (
                <div key={p.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-foreground">{p.label}</span>
                    <span className="font-mono font-semibold">{p.value}/100</span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-muted">
                    <div className="h-full rounded-full bg-ai-accent" style={{ width: `${p.value}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : (
          <TierFeatureGateCard
            stacked
            requiredTier="monthly_premium"
            title={
              isVi
                ? "Mở khóa Career Success Score, Cảnh báo chủ động & Mục tiêu Sự nghiệp"
                : "Unlock Career Success Score, Career Alerts & Career Goals"
            }
            description={
              isVi
                ? "Theo dõi kết quả thực tế (Tăng trưởng thu nhập, Sẵn sàng thăng tiến, Thành tựu học tập, Hiệu suất phỏng vấn), nhận cảnh báo chủ động và quản lý mục tiêu dài hạn với Gói Premium Tháng (99k)."
                : "Track real outcomes (Income Growth, Promotion Readiness, Learning Achievement, Interview Success), proactive alerts, and long-term goals with Monthly Premium (99k)."
            }
          />
        )}
      </div>

      {effectiveFullAnalytics ? (
        <>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {isVi ? "Chuỗi Phiên Tăng trưởng 6 tháng (North Star)" : "6-Month Growth Sessions Trend"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-6 items-end gap-2 pt-4">
              {data.monthly_series.map((pt) => {
                const heightPct = Math.max(8, Math.round((pt.sessions / maxSessions) * 100));
                return (
                  <div key={pt.month} className="flex flex-col items-center gap-1.5">
                    <span className="font-mono text-xs font-semibold text-foreground">
                      {pt.sessions}
                    </span>
                    <div className="flex h-28 w-full items-end justify-center rounded bg-surface-muted/40 p-1">
                      <div
                        className="w-full rounded bg-primary transition-all"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-text-muted">
                      {pt.month.slice(5)}/{pt.month.slice(2, 4)}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-warning" />
              {isVi ? "Cảnh báo & Hành động đề xuất (Career Alerts)" : "Proactive Career Alerts"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {data.alerts.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-success">
                <CheckCircle2 className="h-4 w-4" />
                {isVi
                  ? "Tuyệt vời! Bạn đã kích hoạt đầy đủ mọi chỉ số tăng trưởng sự nghiệp."
                  : "Great job! All core career growth indicators are active."}
              </p>
            ) : (
              data.alerts.map((al) => (
                <div
                  key={al.code}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground">
                      {isVi ? al.title_vi : al.title_en}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {isVi ? al.description_vi : al.description_en}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" className="shrink-0" asChild>
                    <Link href={al.action_href}>
                      {isVi ? "Xử lý" : "Act"}
                      <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Target className="h-4 w-4 text-primary" />
            {isVi ? "Mục tiêu Sự nghiệp (Career Goals)" : "Career Goals Tracker"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleAddGoal} className="grid gap-2.5 sm:grid-cols-12">
            <Input
              className="sm:col-span-5"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder={
                isVi
                  ? "VD: Thăng chức IT Manager / Đạt mức lương 65 triệu..."
                  : "e.g. Promote to IT Manager / Reach 65M VND..."
              }
            />
            <select
              value={goalCategory}
              onChange={(e) => setGoalCategory(e.target.value as GoalCategory)}
              className="flex h-10 rounded-md border border-border bg-surface px-3 text-sm sm:col-span-3"
            >
              <option value="promotion">{isVi ? "Thăng tiến" : "Promotion"}</option>
              <option value="income">{isVi ? "Thu nhập" : "Income Growth"}</option>
              <option value="certification">{isVi ? "Chứng chỉ" : "Certification"}</option>
              <option value="interview">{isVi ? "Phỏng vấn" : "Interview"}</option>
              <option value="skill">{isVi ? "Kỹ năng" : "Skill"}</option>
            </select>
            <Input
              className="sm:col-span-2"
              value={goalMetric}
              onChange={(e) => setGoalMetric(e.target.value)}
              placeholder={isVi ? "Chỉ tiêu (tùy chọn)" : "Target metric"}
            />
            <Button type="submit" className="sm:col-span-2" disabled={createGoal.isPending}>
              <Plus className="mr-1 h-4 w-4" />
              {isVi ? "Thêm" : "Add"}
            </Button>
          </form>

          <div className="space-y-2.5">
            {data.goals.map((g) => (
              <div
                key={g.goal_id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{g.category}</Badge>
                    <p className="font-semibold text-foreground">{g.title}</p>
                    {g.target_metric ? (
                      <span className="font-mono text-text-muted">({g.target_metric})</span>
                    ) : null}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={10}
                    value={g.progress_pct}
                    onChange={(e) =>
                      updateGoal.mutate({
                        goalId: g.goal_id,
                        progress_pct: Number(e.target.value),
                      })
                    }
                    className="w-24"
                  />
                  <span className="w-10 font-mono font-bold">{g.progress_pct}%</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteGoal.mutate(g.goal_id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-error" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
        </>
      ) : null}

      <UpgradePaywallModal
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        reason={paywallReason}
        requiredTier={paywallTier}
      />
    </div>
  );
}
