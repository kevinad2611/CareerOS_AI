"use client";

import { Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiClientError } from "@/lib/api-client";
import { useVerifyEmailMutation } from "../hooks/use-auth";

export function VerifyEmailCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verifyMutation = useVerifyEmailMutation();

  const initialEmail = searchParams.get("email") ?? "";
  const [email, setEmail] = useState(initialEmail);
  const [token, setToken] = useState(searchParams.get("token") ?? "");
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
      setErrorMessage("Vui lòng nhập đầy đủ email và mã xác thực.");
      return;
    }
    try {
      const res = await verifyMutation.mutateAsync({ email, token, action: "verify" });
      setStatusMessage(res.message);
      router.push("/login");
    } catch (error) {
      setErrorMessage(
        error instanceof ApiClientError ? error.message : "Mã xác thực không hợp lệ.",
      );
    }
  }

  async function handleResend() {
    setErrorMessage(null);
    setStatusMessage(null);
    if (!email) {
      setErrorMessage("Vui lòng nhập địa chỉ email để gửi lại.");
      return;
    }
    try {
      const res = await verifyMutation.mutateAsync({ email, action: "resend" });
      setStatusMessage(res.message);
      setCooldown(60);
    } catch (error) {
      setErrorMessage(
        error instanceof ApiClientError ? error.message : "Không thể gửi lại email xác thực.",
      );
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <MailCheck className="h-6 w-6" />
      </div>

      {statusMessage ? <Alert variant="success">{statusMessage}</Alert> : null}
      {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}

      <form onSubmit={handleVerify} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="verify-email">Email đăng ký</Label>
          <Input
            id="verify-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ban@congty.com"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="verify-token">Mã xác thực từ email</Label>
          <Input
            id="verify-token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Nhập mã xác thực 6 chữ số hoặc token"
          />
        </div>

        <Button type="submit" className="w-full" disabled={verifyMutation.isPending}>
          {verifyMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Đang xác thực...
            </>
          ) : (
            "Xác thực tài khoản"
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
            ? `Gửi lại email xác thực (${cooldown}s)`
            : "Gửi lại email xác thực"}
        </Button>
        <p className="text-center text-sm text-text-secondary">
          <Link href="/login" className="font-medium text-primary hover:underline">
            Quay lại trang đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
