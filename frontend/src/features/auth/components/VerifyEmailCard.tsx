"use client";

import { Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getTaxonomyBreadcrumb } from "@/features/profile/taxonomy";
import { ApiClientError } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { useVerifyEmailMutation } from "../hooks/use-auth";

export function VerifyEmailCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verifyMutation = useVerifyEmailMutation();
  const { locale, isVi } = useI18n();

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [token, setToken] = useState(searchParams.get("token") ?? "");
  const registeredIndustry = getTaxonomyBreadcrumb(
    searchParams.get("group"),
    searchParams.get("sector"),
    searchParams.get("spec"),
    locale,
  );
  const [cooldown, setCooldown] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    if (!email || !token) {
      setErrorMessage(
        isVi ? "Vui lòng nhập đầy đủ email và mã xác thực." : "Please enter both email and verification code.",
      );
      return;
    }
    try {
      const res = await verifyMutation.mutateAsync({ email, token, action: "verify" });
      setStatusMessage(res.message);
      router.push("/login");
    } catch (error) {
      setErrorMessage(
        error instanceof ApiClientError
          ? error.message
          : isVi
            ? "Mã xác thực không hợp lệ."
            : "Invalid verification code.",
      );
    }
  }

  async function handleResend() {
    setErrorMessage(null);
    setStatusMessage(null);
    if (!email) {
      setErrorMessage(
        isVi ? "Vui lòng nhập địa chỉ email để gửi lại." : "Please enter your email address first.",
      );
      return;
    }
    try {
      const res = await verifyMutation.mutateAsync({ email, action: "resend" });
      setStatusMessage(res.message);
      setCooldown(60);
    } catch (error) {
      setErrorMessage(
        error instanceof ApiClientError
          ? error.message
          : isVi
            ? "Không thể gửi lại email xác thực."
            : "Unable to resend verification email.",
      );
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <MailCheck className="h-6 w-6" />
        </div>
        {registeredIndustry ? (
          <Badge variant="outline" className="max-w-[260px] truncate text-[11px]">
            {registeredIndustry}
          </Badge>
        ) : null}
      </div>

      {statusMessage ? <Alert variant="success">{statusMessage}</Alert> : null}
      {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}

      <form onSubmit={handleVerify} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="verify-email">{isVi ? "Email đăng ký" : "Registered Email"}</Label>
          <Input
            id="verify-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="verify-token">
            {isVi ? "Mã xác thực từ email" : "Verification Code / Token"}
          </Label>
          <Input
            id="verify-token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder={isVi ? "Nhập mã xác thực 6 chữ số hoặc token" : "Enter 6-digit code or token"}
          />
        </div>

        <Button type="submit" className="w-full" disabled={verifyMutation.isPending}>
          {verifyMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {isVi ? "Đang xác thực..." : "Verifying..."}
            </>
          ) : isVi ? (
            "Xác thực tài khoản"
          ) : (
            "Verify Account"
          )}
        </Button>
      </form>

      <div className="flex flex-col gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={handleResend}
          disabled={cooldown > 0 || verifyMutation.isPending}
          className="w-full"
        >
          {cooldown > 0
            ? isVi
              ? `Gửi lại email xác thực (${cooldown}s)`
              : `Resend verification email (${cooldown}s)`
            : isVi
              ? "Gửi lại email xác thực"
              : "Resend verification email"}
        </Button>
        <p className="text-center text-sm text-text-secondary">
          <Link href="/login" className="font-medium text-primary hover:underline">
            {isVi ? "Quay lại trang đăng nhập" : "Back to Sign In"}
          </Link>
        </p>
      </div>
    </div>
  );
}
