"use client";

import {
  Check,
  Copy,
  ExternalLink,
  FileDown,
  Globe,
  Monitor,
  QrCode,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AiProgressStepper } from "@/components/shared/AiProgressStepper";
import { EmptyState } from "@/components/shared/EmptyState";
import { QuotaBanner } from "@/components/shared/QuotaBanner";
import { UpgradePaywallModal } from "@/components/shared/UpgradePaywallModal";
import { useSubscriptionStatusQuery } from "@/features/subscription/hooks/use-subscription";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserProfileQuery } from "@/features/profile/hooks/use-profile";
import { ApiClientError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  useGeneratePortfolioMutation,
  usePortfoliosQuery,
} from "../hooks/use-portfolio";
import {
  generatePortfolioInputSchema,
  PORTFOLIO_TEMPLATES,
  type PortfolioTemplate,
} from "../schemas";
import { PortfolioRenderer } from "./PortfolioRenderer";
import { QrCodeDialog } from "./QrCodeDialog";

const PORTFOLIO_STEPS = [
  "Bước 1: Tổng hợp dữ liệu Hồ sơ & Kinh nghiệm",
  "Bước 2: AI Claude biên tập nội dung chuẩn Template đã chọn",
  "Bước 3: Xuất bản Public URL, PDF Portfolio A4 và mã QR lên Cloudflare R2",
] as const;

export function PortfolioBuilderWorkspace() {
  const profileQuery = useUserProfileQuery();
  const subQuery = useSubscriptionStatusQuery();
  const portfoliosQuery = usePortfoliosQuery();
  const generateMutation = useGeneratePortfolioMutation();

  const [template, setTemplate] = useState<PortfolioTemplate>("engineer");
  const [slug, setSlug] = useState("");
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const activePortfolio =
    generateMutation.data ?? portfoliosQuery.data?.[0] ?? null;

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = generatePortfolioInputSchema.safeParse({ template, slug });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Slug không hợp lệ.");
      return;
    }

    try {
      const created = await generateMutation.mutateAsync({
        template: parsed.data.template,
        slug: parsed.data.slug,
      });
      setSlug(created.slug);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        setPaywallOpen(true);
      }
    }
  }

  async function handleCopyUrl() {
    if (!activePortfolio) return;
    await navigator.clipboard.writeText(activePortfolio.portfolio_url);
    setCopied(true);
    toast.success("Đã sao chép Public Portfolio URL!");
    window.setTimeout(() => setCopied(false), 2000);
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

      <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-5">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cấu hình Portfolio &amp; 4 Templates</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="space-y-5">
              {formError ? <Alert variant="error">{formError}</Alert> : null}

              <div className="grid gap-3 sm:grid-cols-2">
                {PORTFOLIO_TEMPLATES.map((tpl) => {
                  const selected = template === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplate(tpl.id)}
                      className={cn(
                        "rounded-xl border p-3.5 text-left transition-all",
                        selected
                          ? "border-primary bg-primary-soft ring-2 ring-primary/30"
                          : "border-border bg-surface hover:border-primary/40",
                      )}
                    >
                      <span className={cn("mb-2 block h-2 w-10 rounded-full", tpl.accent)} />
                      <p className="text-sm font-semibold text-foreground">{tpl.name}</p>
                      <p className="mt-1 text-xs text-text-secondary">{tpl.summary}</p>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="portfolio-slug">Đường dẫn công khai (Public URL Slug)</Label>
                <div className="flex items-center">
                  <span className="flex h-10 items-center rounded-l-md border border-r-0 border-border bg-surface-muted px-3 font-mono text-xs text-text-secondary">
                    careeros.ai/p/
                  </span>
                  <Input
                    id="portfolio-slug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="nguyen-van-a"
                    className="rounded-l-none font-mono"
                  />
                </div>
                <p className="text-xs text-text-muted">
                  Để trống nếu muốn hệ thống tự động tạo slug từ họ tên của bạn.
                </p>
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={generateMutation.isPending}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {activePortfolio
                  ? "Cập nhật Portfolio bằng AI"
                  : "Tạo Portfolio Website + PDF + QR"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4 lg:col-span-7">
        {generateMutation.isPending ? (
          <AiProgressStepper
            title="AI Claude đang biên tập Portfolio & xuất PDF/QR..."
            steps={PORTFOLIO_STEPS}
          />
        ) : portfoliosQuery.isLoading ? (
          <Skeleton className="h-96 w-full" />
        ) : !activePortfolio ? (
          <EmptyState
            icon={Globe}
            title="Chưa có Portfolio nào được xuất bản"
            description="Chọn 1 trong 4 mẫu giao diện ở bên trái để tạo ngay Website Portfolio công khai, file PDF A4 và mã QR."
            ctaLabel="Cập nhật Hồ sơ trước khi tạo"
            ctaHref="/profile"
          />
        ) : (
          <>
            <Card>
              <CardContent className="flex flex-wrap items-center justify-between gap-2 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" variant="outline" onClick={handleCopyUrl}>
                    {copied ? (
                      <Check className="mr-1.5 h-4 w-4 text-success" />
                    ) : (
                      <Copy className="mr-1.5 h-4 w-4" />
                    )}
                    Copy URL
                  </Button>
                  <Button size="sm" variant="outline" asChild>
                    <a
                      href={`/p/${activePortfolio.slug}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ExternalLink className="mr-1.5 h-4 w-4" />
                      Mở Public Page
                    </a>
                  </Button>
                  {activePortfolio.pdf_url ? (
                    <Button size="sm" variant="outline" asChild>
                      <a
                        href={activePortfolio.pdf_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <FileDown className="mr-1.5 h-4 w-4" />
                        Tải PDF
                      </a>
                    </Button>
                  ) : null}
                  {activePortfolio.qr_url ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setQrOpen(true)}
                    >
                      <QrCode className="mr-1.5 h-4 w-4" />
                      QR Code
                    </Button>
                  ) : null}
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-border p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("desktop")}
                    className={cn(
                      "rounded-md p-1.5",
                      previewMode === "desktop"
                        ? "bg-primary text-white"
                        : "text-text-secondary",
                    )}
                    aria-label="Xem chế độ Desktop"
                  >
                    <Monitor className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("mobile")}
                    className={cn(
                      "rounded-md p-1.5",
                      previewMode === "mobile"
                        ? "bg-primary text-white"
                        : "text-text-secondary",
                    )}
                    aria-label="Xem chế độ Mobile"
                  >
                    <Smartphone className="h-4 w-4" />
                  </button>
                </div>
              </CardContent>
            </Card>

            <div
              className={cn(
                "mx-auto transition-all",
                previewMode === "mobile" ? "max-w-[390px]" : "w-full",
              )}
            >
              <PortfolioRenderer
                fullName={profileQuery.data?.full_name ?? activePortfolio.slug}
                location={profileQuery.data?.location}
                linkedinUrl={profileQuery.data?.linkedin_url}
                githubUrl={profileQuery.data?.github_url}
                template={activePortfolio.template}
                content={activePortfolio.content}
                pdfUrl={activePortfolio.pdf_url}
                experiences={profileQuery.data?.experiences ?? []}
                certifications={profileQuery.data?.certifications ?? []}
              />
            </div>

            {activePortfolio.qr_url ? (
              <QrCodeDialog
                open={qrOpen}
                onClose={() => setQrOpen(false)}
                qrUrl={activePortfolio.qr_url}
                portfolioUrl={activePortfolio.portfolio_url}
                slug={activePortfolio.slug}
              />
            ) : null}
          </>
        )}
      </div>

      </div>

      <UpgradePaywallModal
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
      />
    </div>
  );
}
