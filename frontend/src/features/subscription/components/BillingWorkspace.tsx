"use client";

import { CheckCircle2, CreditCard, Loader2, Sparkles } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  useCheckoutMutation,
  useSubscriptionStatusQuery,
} from "../hooks/use-subscription";
import type { PaymentGateway } from "../schemas";

const PAYMENT_METHODS: { id: PaymentGateway; name: string; desc: string }[] = [
  {
    id: "vnpay",
    name: "VNPay",
    desc: "QR Ngân hàng, thẻ ATM nội địa, Visa / Mastercard",
  },
  {
    id: "momo",
    name: "Ví MoMo",
    desc: "Thanh toán tức thì bằng ứng dụng ví điện tử MoMo",
  },
];

export function BillingWorkspace() {
  const searchParams = useSearchParams();
  const initialGateway: PaymentGateway =
    searchParams.get("gateway") === "momo" ? "momo" : "vnpay";

  const statusQuery = useSubscriptionStatusQuery();
  const checkoutMutation = useCheckoutMutation();
  const [gateway, setGateway] = useState<PaymentGateway>(initialGateway);

  if (statusQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  const sub = statusQuery.data;
  const isPremium = sub?.plan === "premium";
  const used = sub?.ai_quota_used ?? 0;
  const limit = sub?.ai_quota_limit ?? 5;
  const quotaPct = isPremium ? 100 : Math.min(100, Math.round((used / limit) * 100));

  function handleCheckout() {
    const returnUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/billing/result`
        : undefined;
    checkoutMutation.mutate({ gateway, return_url: returnUrl });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-foreground">
                {isPremium ? "CareerOS Premium Plan" : "CareerOS Free Plan"}
              </h2>
              <Badge variant={isPremium ? "ai" : "default"}>
                {isPremium ? "Premium Active" : "Free"}
              </Badge>
            </div>
            <p className="text-sm text-text-secondary">
              {isPremium && sub?.expires_at
                ? `Hạn sử dụng đến ${new Date(sub.expires_at).toLocaleDateString("vi-VN")} · Không giới hạn lượt AI.`
                : `Đã sử dụng ${used}/${limit} lượt AI trong tháng ${sub?.billing_cycle_month ?? ""}.`}
            </p>
          </div>
          <div className="w-full max-w-xs space-y-1.5">
            <div className="flex justify-between font-mono text-xs">
              <span>AI Quota</span>
              <span>{isPremium ? "Unlimited" : `${sub?.ai_quota_remaining ?? 0}/${limit} còn lại`}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  isPremium ? "bg-ai-accent" : quotaPct >= 100 ? "bg-error" : "bg-primary",
                )}
                style={{ width: `${quotaPct}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">Free Plan</CardTitle>
            <p className="font-mono text-2xl font-bold">0 VNĐ / tháng</p>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-text-secondary">
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />5 lượt phân tích AI / tháng
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />
              User Profile Builder 5 mục
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />1 Portfolio công khai
            </p>
          </CardContent>
        </Card>

        <Card className="border-primary lg:col-span-7">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Premium Plan</CardTitle>
              <Badge variant="ai" className="gap-1">
                <Sparkles className="h-3 w-3" />
                Khuyến nghị
              </Badge>
            </div>
            <p className="font-mono text-3xl font-bold text-primary">99.000 VNĐ / tháng</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-2 text-sm text-foreground sm:grid-cols-2">
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                AI Resume, Roadmap &amp; Skill Gap không giới hạn
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                4 mẫu Portfolio + Xuất PDF A4 + QR Code
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Chọn cổng thanh toán
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setGateway(method.id)}
                    className={cn(
                      "rounded-xl border p-3.5 text-left transition-all",
                      gateway === method.id
                        ? "border-primary bg-primary-soft ring-2 ring-primary/30"
                        : "border-border bg-surface hover:border-primary/40",
                    )}
                  >
                    <p className="text-sm font-semibold text-foreground">{method.name}</p>
                    <p className="mt-1 text-xs text-text-secondary">{method.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="button"
              size="lg"
              className="w-full"
              disabled={isPremium || checkoutMutation.isPending}
              onClick={handleCheckout}
            >
              {checkoutMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang tạo phiên thanh toán...
                </>
              ) : isPremium ? (
                "Bạn đang sử dụng gói Premium"
              ) : (
                `Thanh toán 99.000 VNĐ qua ${gateway === "vnpay" ? "VNPay" : "MoMo"}`
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lịch sử giao dịch</CardTitle>
        </CardHeader>
        <CardContent>
          {!sub || sub.recent_payments.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="Chưa có giao dịch thanh toán nào"
              description="Lịch sử thanh toán gói Premium qua VNPay và MoMo sẽ hiển thị tại đây."
              ctaLabel="Quay lại Dashboard"
              ctaHref="/dashboard"
            />
          ) : (
            <div className="space-y-2.5">
              {sub.recent_payments.map((payment) => (
                <div
                  key={payment.payment_id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4 text-sm"
                >
                  <div>
                    <p className="font-semibold uppercase text-foreground">
                      {payment.gateway}
                    </p>
                    <p className="font-mono text-xs text-text-secondary">
                      {new Date(payment.created_at).toLocaleString("vi-VN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-semibold text-foreground">
                      {payment.amount.toLocaleString("vi-VN")} {payment.currency}
                    </span>
                    <Badge
                      variant={
                        payment.status === "succeeded"
                          ? "success"
                          : payment.status === "failed"
                            ? "error"
                            : "warning"
                      }
                    >
                      {payment.status}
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
