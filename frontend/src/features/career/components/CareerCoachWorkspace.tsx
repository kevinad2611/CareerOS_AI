"use client";

import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { AiProgressStepper } from "@/components/shared/AiProgressStepper";
import { EmptyState } from "@/components/shared/EmptyState";
import { QuotaBanner } from "@/components/shared/QuotaBanner";
import { UpgradePaywallModal } from "@/components/shared/UpgradePaywallModal";
import { useSubscriptionStatusQuery } from "@/features/subscription/hooks/use-subscription";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserProfileQuery } from "@/features/profile/hooks/use-profile";
import { ApiClientError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  useAnalyzeSkillGapMutation,
  useGenerateRoadmapMutation,
  useLatestCareerQuery,
  useToggleMilestoneMutation,
} from "../hooks/use-career";
import { careerInputFormSchema } from "../schemas";
import { CertificationsTab } from "./CertificationsTab";
import { RoadmapTimelineTab } from "./RoadmapTimelineTab";
import { SkillGapTab } from "./SkillGapTab";

type CareerTab = "roadmap" | "skill-gap" | "certifications";

const COACH_STEPS = [
  "Bước 1: Truy vấn chuẩn kỹ năng Qdrant + BGE-M3",
  "Bước 2: Thiết kế lộ trình 12 tháng (>= 12 hành động cụ thể)",
  "Bước 3: Đối chiếu Skill Gap và đề xuất chứng chỉ mục tiêu",
] as const;

const ROLE_PRESETS = [
  { current: "IT Support", target: "Cloud Security Engineer" },
  { current: "OT Engineer", target: "OT/ICS Security Architect" },
  { current: "Data Analyst", target: "Senior Analytics Engineer" },
  { current: "Software Engineer", target: "Staff Platform Engineer" },
  { current: "Tech Lead", target: "IT / Engineering Manager" },
] as const;

export function CareerCoachWorkspace() {
  const profileQuery = useUserProfileQuery();
  const subQuery = useSubscriptionStatusQuery();
  const careerQuery = useLatestCareerQuery();
  const roadmapMutation = useGenerateRoadmapMutation();
  const skillGapMutation = useAnalyzeSkillGapMutation();
  const toggleMutation = useToggleMilestoneMutation();

  const [currentRole, setCurrentRole] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [activeTab, setActiveTab] = useState<CareerTab>("roadmap");
  const [formError, setFormError] = useState<string | null>(null);
  const [paywallOpen, setPaywallOpen] = useState(false);

  useEffect(() => {
    if (profileQuery.data && !currentRole && !targetRole) {
      setCurrentRole(profileQuery.data.current_role ?? "");
      setTargetRole(profileQuery.data.target_role ?? "");
    }
  }, [profileQuery.data, currentRole, targetRole]);

  const isGenerating = roadmapMutation.isPending || skillGapMutation.isPending;
  const roadmap = careerQuery.data?.latest_roadmap ?? null;
  const skillGap = careerQuery.data?.latest_skill_gap ?? null;

  const mergedCerts =
    roadmap?.certification_suggestions ?? skillGap?.certification_suggestions ?? [];

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const parsed = careerInputFormSchema.safeParse({
      current_role: currentRole,
      target_role: targetRole,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Vui lòng nhập đầy đủ vai trò.");
      return;
    }

    try {
      const createdRoadmap = await roadmapMutation.mutateAsync(parsed.data);
      await skillGapMutation.mutateAsync({
        ...parsed.data,
        roadmap_id: createdRoadmap.roadmap_id,
      });
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        setPaywallOpen(true);
      }
    }
  }

  return (
    <div className="space-y-6">
      {subQuery.data ? (
        <QuotaBanner
          plan={subQuery.data.plan}
          remaining={subQuery.data.ai_quota_remaining}
          limit={subQuery.data.ai_quota_limit}
        />
      ) : null}

      <Card>
        <CardContent className="space-y-4 p-5">
          {formError ? <Alert variant="error">{formError}</Alert> : null}

          <form onSubmit={handleGenerate} className="grid gap-3 lg:grid-cols-12">
            <div className="space-y-1.5 lg:col-span-4">
              <Label htmlFor="career-current-role">Vị trí hiện tại (Current Role)</Label>
              <Input
                id="career-current-role"
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value)}
                placeholder="VD: IT Support"
              />
            </div>

            <div className="hidden items-end justify-center pb-2.5 text-text-muted lg:col-span-1 lg:flex">
              <ArrowRight className="h-5 w-5" />
            </div>

            <div className="space-y-1.5 lg:col-span-4">
              <Label htmlFor="career-target-role">Vị trí mục tiêu (Target Role)</Label>
              <Input
                id="career-target-role"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="VD: Cloud Security Engineer"
              />
            </div>

            <div className="flex items-end lg:col-span-3">
              <Button type="submit" className="w-full" disabled={isGenerating}>
                <Sparkles className="mr-2 h-4 w-4" />
                Tạo lộ trình &amp; Skill Gap
              </Button>
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-text-muted">Gợi ý nhanh:</span>
            {ROLE_PRESETS.map((preset) => (
              <button
                key={preset.target}
                type="button"
                onClick={() => {
                  setCurrentRole(preset.current);
                  setTargetRole(preset.target);
                }}
                className="rounded-full border border-border bg-surface-muted/60 px-3 py-1 text-xs text-text-secondary hover:border-primary hover:text-primary"
              >
                {preset.current} → {preset.target}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {isGenerating ? (
        <AiProgressStepper
          title="AI Career Coach đang thiết kế lộ trình 12 tháng & Skill Gap..."
          steps={COACH_STEPS}
        />
      ) : careerQuery.isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : !roadmap && !skillGap ? (
        <EmptyState
          icon={Compass}
          title="Chưa có lộ trình sự nghiệp 12 tháng"
          description="Nhập Current Role và Target Role ở trên để nhận lộ trình >= 12 hành động cụ thể cùng phân tích Skill Gap."
          ctaLabel="Cập nhật kỹ năng trong Profile"
          ctaHref="/profile"
        />
      ) : (
        <div className="space-y-5">
          <div className="flex gap-2 overflow-x-auto border-b border-border pb-2">
            {(
              [
                { id: "roadmap", label: "12-Month Roadmap" },
                { id: "skill-gap", label: "Skill Gap Analysis" },
                { id: "certifications", label: "Certification Suggestions" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "min-h-[40px] whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                  activeTab === tab.id
                    ? "bg-primary text-white"
                    : "text-text-secondary hover:bg-surface-muted hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "roadmap" && roadmap ? (
            <RoadmapTimelineTab
              roadmap={roadmap}
              isToggling={toggleMutation.isPending}
              onToggleMilestone={(index, completed) =>
                toggleMutation.mutate({
                  roadmap_id: roadmap.roadmap_id,
                  index,
                  completed,
                })
              }
            />
          ) : null}

          {activeTab === "skill-gap" && skillGap ? (
            <SkillGapTab skillGap={skillGap} />
          ) : null}

          {activeTab === "certifications" ? (
            <CertificationsTab certifications={mergedCerts} />
          ) : null}
        </div>
      )}

      <UpgradePaywallModal
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
      />
    </div>
  );
}
