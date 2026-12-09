"use client";

import { FileText, Sparkles } from "lucide-react";
import { useState } from "react";
import { AiProgressStepper } from "@/components/shared/AiProgressStepper";
import { EmptyState } from "@/components/shared/EmptyState";
import { QuotaBanner } from "@/components/shared/QuotaBanner";
import { UpgradePaywallModal } from "@/components/shared/UpgradePaywallModal";
import { useSubscriptionStatusQuery } from "@/features/subscription/hooks/use-subscription";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiClientError } from "@/lib/api-client";
import {
  useAnalyzeResumeMutation,
  useResumeDetailQuery,
  useResumesQuery,
  useUploadResumeMutation,
} from "../hooks/use-resume";
import type { ResumeAnalysis } from "../schemas";
import { AnalysisResultsGrid } from "./AnalysisResultsGrid";
import { ResumeUploadDropzone } from "./ResumeUploadDropzone";

const ANALYZE_STEPS = [
  "Bước 1: Đọc cấu trúc & trích xuất nội dung CV",
  "Bước 2: Chấm điểm ATS Score & đối chiếu từ khóa ngành",
  "Bước 3: Tổng hợp điểm mạnh, điểm yếu và đề xuất cải thiện",
] as const;

export function ResumeAnalyzerWorkspace() {
  const resumesQuery = useResumesQuery();
  const subQuery = useSubscriptionStatusQuery();
  const uploadMutation = useUploadResumeMutation();
  const analyzeMutation = useAnalyzeResumeMutation();

  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);
  const [targetRole, setTargetRole] = useState("");
  const [activeAnalysis, setActiveAnalysis] = useState<ResumeAnalysis | null>(null);
  const [paywallOpen, setPaywallOpen] = useState(false);

  const detailQuery = useResumeDetailQuery(selectedResumeId);
  const displayedAnalysis = activeAnalysis ?? detailQuery.data?.latest_analysis ?? null;

  async function handleFileSelected(file: File) {
    const uploaded = await uploadMutation.mutateAsync(file);
    setSelectedResumeId(uploaded.resume_id);
    setActiveAnalysis(null);
  }

  async function handleAnalyze(resumeId: string) {
    setSelectedResumeId(resumeId);
    try {
      const result = await analyzeMutation.mutateAsync({
        resume_id: resumeId,
        target_role: targetRole.trim() || undefined,
      });
      setActiveAnalysis(result);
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
        <CardHeader>
          <CardTitle className="text-base">Tải lên CV để phân tích ATS</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ResumeUploadDropzone
            isUploading={uploadMutation.isPending}
            onFileSelected={handleFileSelected}
          />

          <div className="grid gap-3 sm:grid-cols-12">
            <div className="space-y-1.5 sm:col-span-8">
              <Label htmlFor="resume-target-role">Vị trí mục tiêu (tùy chọn)</Label>
              <Input
                id="resume-target-role"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="VD: Cloud Security Engineer, Senior Data Analyst..."
              />
            </div>
            <div className="flex items-end sm:col-span-4">
              <Button
                type="button"
                className="w-full"
                disabled={!selectedResumeId || analyzeMutation.isPending}
                onClick={() => selectedResumeId && handleAnalyze(selectedResumeId)}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Phân tích CV bằng AI
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {analyzeMutation.isPending ? (
        <AiProgressStepper
          title="AI Gateway đang phân tích CV chuẩn ATS..."
          steps={ANALYZE_STEPS}
        />
      ) : displayedAnalysis ? (
        <AnalysisResultsGrid analysis={displayedAnalysis} />
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lịch sử CV đã tải lên</CardTitle>
        </CardHeader>
        <CardContent>
          {resumesQuery.isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : !resumesQuery.data || resumesQuery.data.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Chưa có CV nào được tải lên"
              description="Tải lên CV định dạng PDF hoặc DOCX ở khung trên để bắt đầu chấm điểm ATS."
              ctaLabel="Cập nhật Hồ sơ cá nhân"
              ctaHref="/profile"
            />
          ) : (
            <div className="space-y-2.5">
              {resumesQuery.data.map((item) => (
                <div
                  key={item.resume_id}
                  className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {item.file_name}
                    </p>
                    <p className="font-mono text-xs text-text-secondary">
                      {(item.file_size_bytes / 1024).toFixed(1)} KB ·{" "}
                      {new Date(item.created_at).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.latest_ats_score != null ? (
                      <Badge variant="default" className="font-mono">
                        ATS {item.latest_ats_score}/100
                      </Badge>
                    ) : null}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedResumeId(item.resume_id);
                        setActiveAnalysis(null);
                      }}
                    >
                      Xem lại
                    </Button>
                    <Button
                      size="sm"
                      disabled={analyzeMutation.isPending}
                      onClick={() => handleAnalyze(item.resume_id)}
                    >
                      Phân tích
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <UpgradePaywallModal
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
      />
    </div>
  );
}
