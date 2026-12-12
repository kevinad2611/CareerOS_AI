"use client";

import { AlertCircle, Check, Copy, Gift, Loader2, RefreshCw, Sparkles, Users } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n";
import { useApplyReferralMutation, useReferralDashboardQuery } from "../hooks";

export function ReferralWorkspace() {
  const { isVi } = useI18n();
  const dateLocale = isVi ? "vi-VN" : "en-US";
  const refQuery = useReferralDashboardQuery();
  const applyMutation = useApplyReferralMutation();
  const [copied, setCopied] = useState(false);
  const [codeInput, setCodeInput] = useState("");

  if (refQuery.isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (refQuery.isError) {
    return (
      <Card className="border-error/30 bg-error/5">
        <CardContent className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-sm">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-error" />
            <div>
              <p className="font-semibold text-foreground">
                {isVi
                  ? "Không thể tải dữ liệu chương trình Giới thiệu"
                  : "Unable to load Referral Rewards data"}
              </p>
              <p className="text-xs text-text-secondary">
                {isVi
                  ? "Vui lòng kiểm tra kết nối hoặc bấm Thử lại."
                  : "Please check your connection and try again."}
              </p>
            </div>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={() => void refQuery.refetch()}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            {isVi ? "Thử lại" : "Retry"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const data = refQuery.data;
  if (!data) return null;

  async function handleCopy(text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(isVi ? "Đã sao chép đường dẫn giới thiệu!" : "Referral link copied!");
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function handleApply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!codeInput.trim()) return;
    await applyMutation.mutateAsync(codeInput.trim());
    setCodeInput("");
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="flex items-center gap-1.5 text-xs text-text-secondary">
              <Users className="h-4 w-4 text-primary" />
              {isVi ? "Lượt mời thành công" : "Successful Referrals"}
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-foreground">
              {data.total_referrals}
            </p>
          </CardContent>
        </Card>
        <Card className="border-primary/30 bg-primary-soft/30">
          <CardContent className="p-5">
            <p className="flex items-center gap-1.5 text-xs text-text-secondary">
              <Sparkles className="h-4 w-4 text-primary" />
              {isVi ? "Ngày Premium đã nhận" : "Premium Days Earned"}
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-primary">
              +{data.total_premium_days_earned}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="flex items-center gap-1.5 text-xs text-text-secondary">
              <Gift className="h-4 w-4 text-ai-accent" />
              {isVi ? "Lượt AI thưởng đã nhận" : "Bonus AI Credits Earned"}
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-foreground">
              +{data.total_bonus_credits_earned}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {isVi ? "Link & Mã giới thiệu của bạn" : "Your Personal Referral Code & Link"}
          </CardTitle>
          <p className="text-xs text-text-secondary">
            {isVi
              ? `Mỗi người bạn đăng ký qua mã này: bạn nhận +${data.reward_policy_referrer_days} ngày Premium & +${data.reward_policy_referrer_credits} lượt AI; bạn của bạn nhận ngay +${data.reward_policy_referee_credits} lượt AI thưởng.`
              : `For every friend who joins: you earn +${data.reward_policy_referrer_days} Premium days & +${data.reward_policy_referrer_credits} AI credits; they receive +${data.reward_policy_referee_credits} bonus AI credits.`}
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="ai" className="px-3 py-1 font-mono text-sm">
              {data.referral_code}
            </Badge>
            <Input
              id="referral-share-url"
              name="referral_share_url"
              aria-label={isVi ? "Đường dẫn giới thiệu của bạn" : "Your personal referral link"}
              readOnly
              value={data.share_url}
              className="max-w-md font-mono text-xs"
            />
            <Button type="button" onClick={() => void handleCopy(data.share_url)}>
              {copied ? (
                <Check className="mr-1.5 h-4 w-4" />
              ) : (
                <Copy className="mr-1.5 h-4 w-4" />
              )}
              {isVi ? "Sao chép link mời" : "Copy Invite Link"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {!data.has_applied_referral ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {isVi ? "Nhập mã giới thiệu từ bạn bè" : "Have a Friend's Referral Code?"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleApply} className="flex max-w-md gap-2">
              <Input
                id="referral-code-input"
                name="referral_code"
                aria-label={isVi ? "Mã giới thiệu từ bạn bè" : "Friend's referral code"}
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="CAREER-XXXXXX"
                className="font-mono uppercase"
              />
              <Button type="submit" disabled={applyMutation.isPending || !codeInput.trim()}>
                {applyMutation.isPending ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : null}
                {isVi ? "Áp dụng" : "Apply"}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {isVi ? "Lịch sử giới thiệu" : "Referral History"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.history.length === 0 ? (
            <p className="text-xs text-text-secondary">
              {isVi
                ? "Chưa có lượt giới thiệu nào — chia sẻ link mời cho đồng nghiệp để nhận ngày Premium miễn phí!"
                : "No referrals yet — share your invite link with colleagues to earn free Premium days!"}
            </p>
          ) : (
            <div className="divide-y divide-border">
              {data.history.map((item) => (
                <div
                  key={item.referral_id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-foreground">{item.referee_name}</p>
                    <p className="font-mono text-[11px] text-text-muted">
                      {new Date(item.created_at).toLocaleString(dateLocale)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="success">
                      +{item.premium_days_earned}d Premium · +{item.bonus_credits_earned} AI
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
