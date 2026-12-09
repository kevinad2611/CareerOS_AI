"use client";

import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSubscriptionStatusQuery } from "../hooks/use-subscription";

export function PaymentResultCard() {
  const searchParams = useSearchParams();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const vnpCode = searchParams.get("vnp_ResponseCode");
  const momoCode = searchParams.get("resultCode");
  const explicitlyFailed =
    (vnpCode !== null && vnpCode !== "00") ||
    (momoCode !== null && momoCode !== "0");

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
          <h1 className="text-xl font-bold text-foreground">
            Nâng cấp Premium thành công!
          </h1>
          <p className="text-sm text-text-secondary">
            Tài khoản của bạn đã mở khóa toàn bộ tính năng AI không giới hạn trong 30 ngày.
          </p>
          <Button asChild className="w-full">
            <Link href="/dashboard">Về Career Dashboard</Link>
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
          <h1 className="text-xl font-bold text-foreground">
            {explicitlyFailed
              ? "Giao dịch thanh toán chưa hoàn tất"
              : "Chưa nhận được xác nhận từ cổng thanh toán"}
          </h1>
          <p className="text-sm text-text-secondary">
            Nếu tiền đã bị trừ, hệ thống tự động đối soát qua Webhook/Retry trong vài phút.
          </p>
          <div className="flex gap-2">
            <Button asChild className="flex-1">
              <Link href="/billing">Thử lại</Link>
            </Button>
            <Button variant="outline" asChild className="flex-1">
              <Link href="/dashboard">Về Dashboard</Link>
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
        <h1 className="text-xl font-bold text-foreground">
          Đang xác nhận giao dịch...
        </h1>
        <p className="text-sm text-text-secondary">
          Đang chờ xác nhận chữ ký từ cổng thanh toán ({elapsedSeconds}s / 15s).
        </p>
      </CardContent>
    </Card>
  );
}
