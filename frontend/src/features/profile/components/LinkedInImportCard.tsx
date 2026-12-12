"use client";

import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileUp,
  Linkedin,
  Loader2,
  Lock,
  RefreshCw,
} from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { TierFeatureGateCard } from "@/components/shared/TierFeatureGateCard";
import { UpgradePaywallModal } from "@/components/shared/UpgradePaywallModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  useImportLinkedInPdfMutation,
  useImportLinkedInTextMutation,
  useLinkedInImportsQuery,
  useSyncLinkedInMutation,
} from "@/features/growth/hooks";
import { useSubscriptionStatusQuery } from "@/features/subscription/hooks/use-subscription";
import { ApiClientError } from "@/lib/api-client";
import { getProfileDict, useI18n } from "@/lib/i18n";

export function LinkedInImportCard() {
  const { locale, isVi } = useI18n();
  const w = getProfileDict(locale).wizard;
  const subQuery = useSubscriptionStatusQuery();
  const importsQuery = useLinkedInImportsQuery();
  const textImportMutation = useImportLinkedInTextMutation();
  const pdfImportMutation = useImportLinkedInPdfMutation();
  const syncMutation = useSyncLinkedInMutation();

  const canLinkedIn = subQuery.data?.entitlements?.linkedin_import ?? false;

  const [expanded, setExpanded] = useState(false);
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [profileText, setProfileText] = useState("");
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallReason, setPaywallReason] = useState<string | undefined>(undefined);

  const latestImport =
    textImportMutation.data ?? pdfImportMutation.data ?? importsQuery.data?.[0] ?? null;
  const isImporting = textImportMutation.isPending || pdfImportMutation.isPending;

  async function handleTextImport(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (profileText.trim().length < 50) return;
    try {
      await textImportMutation.mutateAsync({
        linkedin_url: linkedinUrl.trim() || undefined,
        profile_text: profileText.trim(),
      });
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        setPaywallReason(error.message);
        setPaywallOpen(true);
      }
    }
  }

  async function handlePdfUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await pdfImportMutation.mutateAsync({
        file,
        linkedin_url: linkedinUrl.trim() || undefined,
      });
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        setPaywallReason(error.message);
        setPaywallOpen(true);
      }
    }
  }

  return (
    <Card className="border-primary/20">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Linkedin className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-foreground">
                {isVi ? "Nhập & Đồng bộ Hồ sơ LinkedIn" : "LinkedIn Profile Import & Sync"}
              </p>
              <Badge variant={canLinkedIn ? "outline" : "ai"} className="gap-1 text-[11px]">
                {!canLinkedIn ? <Lock className="h-2.5 w-2.5" /> : null}
                {canLinkedIn
                  ? isVi
                    ? "PDF / Văn bản"
                    : "PDF / Text"
                  : isVi
                    ? "Premium Tháng+"
                    : "Monthly Premium+"}
              </Badge>
            </div>
            <p className="text-xs text-text-secondary">{w.linkedinCollapseHint}</p>
          </div>
        </div>

        <Button
          type="button"
          size="sm"
          variant={expanded ? "ghost" : "outline"}
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? (
            <>
              {isVi ? "Thu gọn" : "Collapse"}
              <ChevronUp className="ml-1.5 h-4 w-4" />
            </>
          ) : (
            <>
              {isVi ? "Mở rộng" : "Expand"}
              <ChevronDown className="ml-1.5 h-4 w-4" />
            </>
          )}
        </Button>
      </div>

      {expanded ? (
        <CardContent className="space-y-4 border-t border-border pt-4">
          {subQuery.data && !canLinkedIn ? (
            <TierFeatureGateCard
              compact
              requiredTier="monthly_premium"
              title={
                isVi
                  ? "Nhập & Đồng bộ Hồ sơ LinkedIn thuộc Gói Premium Tháng+"
                  : "LinkedIn Import & Sync requires Monthly Premium+"
              }
              description={
                isVi
                  ? "Nâng cấp Gói Premium Tháng (99.000 VNĐ/30 ngày) hoặc Professional (299.000 VNĐ/30 ngày) để tự động trích xuất PDF/text từ LinkedIn, đối chiếu khác biệt và đồng bộ 1-click vào cả 5 bước Hồ sơ."
                  : "Upgrade to Monthly Premium (99k VND/30d) or Professional (299k VND/30d) to parse LinkedIn PDFs/text, compare diffs, and sync cleanly across all 5 profile steps."
              }
            />
          ) : (
            <>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="li-url">
                    {isVi ? "Đường dẫn LinkedIn (tùy chọn)" : "LinkedIn URL (Optional)"}
                  </Label>
                  <Input
                    id="li-url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/your-handle"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="li-pdf">
                    {isVi ? "Cách 1: Tải file LinkedIn PDF" : "Option 1: Upload LinkedIn PDF"}
                  </Label>
                  <label
                    htmlFor="li-pdf"
                    className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-primary/40 bg-primary-soft/40 px-3 text-xs font-medium text-primary hover:bg-primary-soft"
                  >
                    {pdfImportMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileUp className="h-4 w-4" />
                    )}
                    {isVi ? "Chọn file PDF xuất từ LinkedIn" : "Choose LinkedIn PDF File"}
                    <input
                      id="li-pdf"
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      disabled={isImporting}
                      onChange={(e) => void handlePdfUpload(e)}
                    />
                  </label>
                </div>
              </div>

              <form onSubmit={handleTextImport} className="space-y-2.5">
                <Label htmlFor="li-text">
                  {isVi
                    ? "Cách 2: Dán nội dung trang LinkedIn (About, Experience, Skills, Education)"
                    : "Option 2: Paste LinkedIn Profile Text"}
                </Label>
                <Textarea
                  id="li-text"
                  name="linkedin_profile_text"
                  rows={4}
                  value={profileText}
                  onChange={(e) => setProfileText(e.target.value)}
                  placeholder={
                    isVi
                      ? "Dán tối thiểu 50 ký tự thông tin từ trang LinkedIn..."
                      : "Paste at least 50 characters from your LinkedIn profile..."
                  }
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={isImporting || profileText.trim().length < 50}
                >
                  {textImportMutation.isPending ? (
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  ) : null}
                  {isVi ? "Phân tích & So sánh khác biệt" : "Parse & Compare Diff"}
                </Button>
              </form>

              {latestImport ? (
                <div className="space-y-3 rounded-lg border border-border bg-surface-muted/40 p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-foreground">
                      {isVi ? "Kết quả so sánh với Hồ sơ hiện tại" : "Diff Preview vs Current Profile"}
                    </p>
                    <Badge variant={latestImport.status === "synced" ? "success" : "warning"}>
                      {latestImport.status === "synced"
                        ? isVi
                          ? "Đã đồng bộ"
                          : "Synced"
                        : isVi
                          ? "Chờ đồng bộ"
                          : "Ready to Sync"}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">
                      +{latestImport.diff_summary.new_skills.length}{" "}
                      {isVi ? "kỹ năng mới" : "new skills"}
                    </Badge>
                    <Badge variant="outline">
                      +{latestImport.diff_summary.new_experiences_count}{" "}
                      {isVi ? "kinh nghiệm mới" : "new experiences"}
                    </Badge>
                    <Badge variant="outline">
                      +{latestImport.diff_summary.new_educations_count}{" "}
                      {isVi ? "học vấn mới" : "new educations"}
                    </Badge>
                    <Badge variant="outline">
                      +{latestImport.diff_summary.new_certifications_count}{" "}
                      {isVi ? "chứng chỉ mới" : "new certs"}
                    </Badge>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    disabled={syncMutation.isPending}
                    onClick={() =>
                      syncMutation.mutate({
                        importId: latestImport.import_id,
                        sync_profile_fields: true,
                        sync_experiences: true,
                        sync_educations: true,
                        sync_skills: true,
                        sync_certifications: true,
                      })
                    }
                  >
                    {syncMutation.isPending ? (
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    ) : latestImport.status === "synced" ? (
                      <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                    ) : (
                      <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                    )}
                    {isVi ? "Đồng bộ vào Hồ sơ CareerOS" : "Sync into CareerOS Profile"}
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </CardContent>
      ) : null}

      <UpgradePaywallModal
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        reason={paywallReason}
        requiredTier="monthly_premium"
      />
    </Card>
  );
}
