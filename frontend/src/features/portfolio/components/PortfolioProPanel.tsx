"use client";

import { BarChart3, Eye, Globe, Loader2, Lock, QrCode, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { useUpdateCustomDomainMutation } from "../hooks/use-portfolio";
import type { PortfolioItem } from "../schemas";

interface PortfolioProPanelProps {
  portfolio: PortfolioItem | null;
  hasCustomDomain: boolean;
  hasAnalytics: boolean;
  onRequirePremium: (reason: string) => void;
}

export function PortfolioProPanel({
  portfolio,
  hasCustomDomain,
  hasAnalytics,
  onRequirePremium,
}: PortfolioProPanelProps) {
  const { isVi } = useI18n();
  const dateLocale = isVi ? "vi-VN" : "en-US";
  const updateDomainMutation = useUpdateCustomDomainMutation();
  const [domainInput, setDomainInput] = useState(portfolio?.custom_domain ?? "");

  useEffect(() => {
    setDomainInput(portfolio?.custom_domain ?? "");
  }, [portfolio?.portfolio_id, portfolio?.custom_domain]);

  async function handleSaveDomain(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasCustomDomain) {
      onRequirePremium(
        isVi
          ? "Gắn Tên miền riêng (Custom Domain) là quyền lợi của Gói Premium Tháng (99.000 VNĐ/30 ngày)."
          : "Custom Domain attachment is a Monthly Premium perk (99,000 VND / 30 days).",
      );
      return;
    }
    if (!portfolio) return;
    await updateDomainMutation.mutateAsync({
      portfolioId: portfolio.portfolio_id,
      customDomain: domainInput.trim() || null,
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <BarChart3 className="h-4 w-4 text-primary" />
              {isVi ? "Thống kê Portfolio & Quét mã QR" : "Portfolio & QR Scan Analytics"}
            </CardTitle>
            <Badge variant={hasAnalytics ? "ai" : "outline"} className="gap-1 text-[11px]">
              {hasAnalytics ? <Sparkles className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
              {isVi ? "Premium Tháng" : "Monthly Premium"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {hasAnalytics ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border bg-surface-muted/40 p-3">
                  <p className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <Eye className="h-3.5 w-3.5 text-primary" />
                    {isVi ? "Lượt xem trang" : "Page Views"}
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-foreground">
                    {portfolio?.view_count ?? 0}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-surface-muted/40 p-3">
                  <p className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <QrCode className="h-3.5 w-3.5 text-ai-accent" />
                    {isVi ? "Lượt quét mã QR" : "QR Scans"}
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-foreground">
                    {portfolio?.qr_scan_count ?? 0}
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-text-muted">
                {portfolio?.last_viewed_at
                  ? `${isVi ? "Lần xem gần nhất:" : "Last viewed:"} ${new Date(portfolio.last_viewed_at).toLocaleString(dateLocale)}`
                  : isVi
                    ? "Mở liên kết công khai hoặc quét mã QR (?src=qr) để ghi nhận thống kê thời gian thực."
                    : "Open your public link or scan your QR code (?src=qr) to record real-time traffic."}
              </p>
            </>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-surface-muted/40 p-3.5 text-xs">
              <p className="font-medium text-foreground">
                {isVi
                  ? "Theo dõi chính xác nhà tuyển dụng xem trang & quét mã QR từ CV."
                  : "Track recruiter page views and QR scans directly from your CV."}
              </p>
              <p className="mt-1 text-text-secondary">
                {isVi
                  ? "Nâng cấp Gói Premium Tháng (99.000 VNĐ/30 ngày) để mở khóa Pro Analytics."
                  : "Upgrade to Monthly Premium (99,000 VND/30 days) to unlock Pro Analytics."}
              </p>
              <Button size="sm" variant="outline" className="mt-2.5" asChild>
                <Link href="/billing?tier=monthly_premium">
                  <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                  {isVi ? "Mở khóa Premium Tháng" : "Unlock Monthly Premium"}
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Globe className="h-4 w-4 text-primary" />
              {isVi ? "Tên miền riêng (Custom Domain)" : "Custom Domain"}
            </CardTitle>
            <Badge variant={hasCustomDomain ? "ai" : "outline"} className="gap-1 text-[11px]">
              {hasCustomDomain ? <Sparkles className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
              {isVi ? "Premium Tháng" : "Monthly Premium"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {hasCustomDomain ? (
            <form onSubmit={handleSaveDomain} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="portfolio-custom-domain">
                  {isVi ? "Tên miền của bạn" : "Your Custom Domain"}
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="portfolio-custom-domain"
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder="portfolio.tenban.vn"
                    disabled={!portfolio || updateDomainMutation.isPending}
                    className="font-mono text-xs"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!portfolio || updateDomainMutation.isPending}
                  >
                    {updateDomainMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isVi ? (
                      "Lưu"
                    ) : (
                      "Save"
                    )}
                  </Button>
                </div>
              </div>
              <div className="rounded-lg border border-border bg-surface-muted/40 p-2.5 font-mono text-[11px] text-text-secondary">
                <p className="font-sans font-semibold text-foreground">
                  {isVi ? "Hướng dẫn cấu hình DNS (CNAME):" : "DNS Configuration (CNAME):"}
                </p>
                <p className="mt-1">
                  Type: <span className="text-foreground">CNAME</span> · Host:{" "}
                  <span className="text-foreground">{domainInput || "portfolio"}</span> · Target:{" "}
                  <span className="text-primary">cname.careeros.ai</span>
                </p>
              </div>
            </form>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-surface-muted/40 p-3.5 text-xs">
              <p className="font-medium text-foreground">
                {isVi
                  ? "Gắn thương hiệu cá nhân dạng portfolio.tenban.vn thay cho đường dẫn mặc định."
                  : "Attach your personal domain like portfolio.yourname.com instead of the default link."}
              </p>
              <Button size="sm" variant="outline" className="mt-2.5" asChild>
                <Link href="/billing?tier=monthly_premium">
                  <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                  {isVi ? "Nâng cấp Premium Tháng (99k)" : "Upgrade to Monthly Premium (99k)"}
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
