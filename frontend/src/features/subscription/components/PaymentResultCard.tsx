"use client";

import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getBillingDict, useI18n } from "@/lib/i18n";
import { useSubscriptionStatusQuery } from "../hooks/use-subscription";

export function PaymentResultCard() {
  const { locale } = useI18n();
  const t = getBillingDict(locale).result;
  const searchParams = useSearchParams();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const vnpCode = searchParams.get("vnp_ResponseCode");
  const momoCode = searchParams.get("resultCode");
  const explicitlyFailed =
    (vnpCode !== null && vnpCode !== "00") || (momoCode !== null && momoCode !== "0");

  const shouldPoll = !explicitlyFailed && elapsedSeconds < 15;
  const statusQuery = useSubscriptionStatusQuery(shouldPoll ? 3000 : false);
  const isPremiumActive = statusQuery.data?.plan === "premium";

  useEffect(() => {
    if (!shouldPoll || isPremiumActive) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [shouldPoll, isPremiumActive]);

  if (isPremiumActive) {
    return (
      <Card className="mx-auto max-w-md border-success/40">
        <CardContent className="space-y-4 p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <h1 className="text-xl font-bold text-foreground">{t.successTitle}</h1>
          <p className="text-sm text-text-secondary">{t.successDesc}</p>
          <Button asChild className="w-full">
            <Link href="/dashboard">{t.backDashboard}</Link>
          </Button>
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
