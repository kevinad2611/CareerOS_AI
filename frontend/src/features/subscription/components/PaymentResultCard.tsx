"use client";

import { CheckCircle2, Loader2, ShieldCheck, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getBillingDict, useI18n } from "@/lib/i18n";
import {
  useDevCompletePaymentMutation,
  useSubscriptionStatusQuery,
} from "../hooks/use-subscription";

export function PaymentResultCard() {
  const { locale, isVi } = useI18n();
  const dict = getBillingDict(locale);
  const t = dict.result;
  const searchParams = useSearchParams();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [sandboxOutcome, setSandboxOutcome] = useState<"idle" | "succeeded" | "failed">("idle");

  const isSandbox = searchParams.get("mode") === "sandbox";
  const paymentId = searchParams.get("payment_id");
  const rawTier = searchParams.get("tier");
  const sandboxTier =
    rawTier === "job_hunt_pass"
      ? "job_hunt_pass"
      : rawTier === "professional"
        ? "professional"
        : "monthly_premium";
  const sandboxGateway = (searchParams.get("gateway") ?? "vnpay").toUpperCase();
  const sandboxAmount = Number.parseInt(searchParams.get("amount") ?? "99000", 10);

  const vnpCode = searchParams.get("vnp_ResponseCode");
  const momoCode = searchParams.get("resultCode");
  const explicitlyFailed =
    sandboxOutcome === "failed" ||
    (vnpCode !== null && vnpCode !== "00") ||
    (momoCode !== null && momoCode !== "0");

  const devCompleteMutation = useDevCompletePaymentMutation();

  const shouldPoll = !isSandbox && !explicitlyFailed && elapsedSeconds < 15;
  const statusQuery = useSubscriptionStatusQuery(shouldPoll ? 3000 : false);
  const activeTier = statusQuery.data?.billing_tier ?? "free";
  const isActivated =
    sandboxOutcome === "succeeded" ||
    (!isSandbox && statusQuery.data?.plan === "premium");

  useEffect(() => {
    if (!shouldPoll || isActivated) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [shouldPoll, isActivated]);

  async function handleSandboxAction(outcome: "succeeded" | "failed") {
    if (!paymentId) return;
    try {
      const res = await devCompleteMutation.mutateAsync({ payment_id: paymentId, outcome });
      setSandboxOutcome(res.payment_status === "succeeded" ? "succeeded" : "failed");
    } catch {
      // Error toast handled by mutation
    }
  }

  if (isSandbox && sandboxOutcome === "idle" && paymentId) {
    const tierLabel = dict.tierNames[sandboxTier];
    const dateLocale = isVi ? "vi-VN" : "en-US";
    return (
      <Card className="mx-auto max-w-lg border-primary/30">
        <CardContent className="space-y-5 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <Badge variant="ai">DEV SANDBOX · {sandboxGateway}</Badge>
            <h1 className="text-xl font-bold text-foreground">{t.sandboxTitle}</h1>
            <p className="text-sm text-text-secondary">{t.sandboxDesc}</p>
          </div>
          <div className="rounded-lg border border-border bg-surface-muted/40 p-4 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-text-secondary">{dict.currentPlanLabel}:</span>
              <span className="font-semibold text-foreground">{tierLabel}</span>
            </div>
            <div className="mt-1.5 flex justify-between">
              <span className="text-text-secondary">{isVi ? "Số tiền:" : "Amount:"}</span>
              <span className="font-mono font-bold text-primary">
                {sandboxAmount.toLocaleString(dateLocale)} VNĐ
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Button
              type="button"
              className="flex-1"
              disabled={devCompleteMutation.isPending}
              onClick={() => void handleSandboxAction("succeeded")}
            >
              {devCompleteMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="mr-2 h-4 w-4" />
              )}
              {t.sandboxApprove}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              disabled={devCompleteMutation.isPending}
              onClick={() => void handleSandboxAction("failed")}
            >
              <XCircle className="mr-2 h-4 w-4 text-error" />
              {t.sandboxReject}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isActivated) {
    const resolvedTier = isSandbox ? sandboxTier : activeTier;
    const tierLabel = dict.tierNames[resolvedTier];
    return (
      <Card className="mx-auto max-w-md border-success/40">
        <CardContent className="space-y-4 p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <h1 className="text-xl font-bold text-foreground">{t.successTitle}</h1>
          <p className="text-sm text-text-secondary">{t.successDesc(tierLabel)}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild className="flex-1">
              <Link href="/dashboard">{t.backDashboard}</Link>
            </Button>
            <Button variant="outline" asChild className="flex-1">
              <Link href="/billing">{t.goBilling}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (explicitlyFailed || elapsedSeconds >= 15) {
    return (
      <Card className="mx-auto max-w-md border-error/40">
        <CardContent className="space-y-4 p-8 text-center">
          <XCircle className="mx-auto h-12 w-12 text-error" />
          <h1 className="text-xl font-bold text-foreground">{t.failedTitle}</h1>
          <p className="text-sm text-text-secondary">{t.failedDesc}</p>
          <div className="flex gap-2">
            <Button asChild className="flex-1">
              <Link href="/billing">{t.retryBilling}</Link>
            </Button>
            <Button variant="outline" asChild className="flex-1">
              <Link href="/dashboard">{t.backDashboard}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-md">
      <CardContent className="space-y-4 p-8 text-center">
        <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
        <h1 className="text-xl font-bold text-foreground">{t.pendingTitle}</h1>
        <p className="text-sm text-text-secondary">
          {t.pendingDesc} ({elapsedSeconds}s / 15s)
        </p>
      </CardContent>
    </Card>
  );
}
