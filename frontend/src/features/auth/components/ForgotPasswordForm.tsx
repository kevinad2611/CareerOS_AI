"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiClientError } from "@/lib/api-client";
import {
  useForgotPasswordMutation,
  useResetPasswordMutation,
} from "../hooks/use-auth";
import { forgotPasswordSchema, resetPasswordSchema } from "../schemas";
import { PasswordStrengthBar } from "./PasswordStrengthBar";

export function ForgotPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const recoveryToken = searchParams.get("access_token") ?? searchParams.get("token");

  const forgotMutation = useForgotPasswordMutation();
  const resetMutation = useResetPasswordMutation();

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleRequestReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Email không hợp lệ.");
      return;
    }

    try {
      const res = await forgotMutation.mutateAsync(parsed.data);
      setSuccessMessage(res.message);
    } catch (error) {
      setErrorMessage(
        error instanceof ApiClientError ? error.message : "Không thể gửi yêu cầu.",
      );
    }
  }

  async function handleConfirmReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const parsed = resetPasswordSchema.safeParse({
      access_token: recoveryToken ?? "",
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Mật khẩu mới không hợp lệ.");
      return;
    }

    try {
      const res = await resetMutation.mutateAsync({
        access_token: parsed.data.access_token,
        new_password: parsed.data.new_password,
      });
      setSuccessMessage(res.message);
      router.push("/login");
    } catch (error) {
      setErrorMessage(
        error instanceof ApiClientError ? error.message : "Không thể đặt lại mật khẩu.",
      );
    }
  }

  if (recoveryToken) {
    return (
      <form onSubmit={handleConfirmReset} className="space-y-4" noValidate>
        {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}
        {successMessage ? <Alert variant="success">{successMessage}</Alert> : null}

        <div className="space-y-1.5">
          <Label htmlFor="reset-new-password">Mật khẩu mới</Label>
          <Input
            id="reset-new-password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Nhập mật khẩu mới"
            required
          />
          <PasswordStrengthBar password={newPassword} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reset-confirm-password">Xác nhận mật khẩu mới</Label>
          <Input
            id="reset-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Nhập lại mật khẩu mới"
            required
          />
        </div>

        <Button type="submit" className="w-full" disabled={resetMutation.isPending}>
          {resetMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Đang cập nhật mật khẩu...
            </>
          ) : (
            "Đặt lại mật khẩu"
          )}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleRequestReset} className="space-y-4" noValidate>
      {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}
      {successMessage ? <Alert variant="success">{successMessage}</Alert> : null}

      <div className="space-y-1.5">
        <Label htmlFor="forgot-email">Email tài khoản</Label>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          placeholder="ban@congty.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <Button type="submit" className="w-full" disabled={forgotMutation.isPending}>
        {forgotMutation.isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Đang gửi liên kết...
          </>
        ) : (
          "Gửi liên kết đặt lại mật khẩu"
        )}
      </Button>

      <p className="text-center text-sm text-text-secondary">
        Nhớ mật khẩu rồi?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
