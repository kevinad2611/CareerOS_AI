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
import { getAuthDict, useI18n } from "@/lib/i18n";
import { useForgotPasswordMutation, useResetPasswordMutation } from "../hooks/use-auth";
import { forgotPasswordSchema, resetPasswordSchema } from "../schemas";
import { PasswordStrengthBar } from "./PasswordStrengthBar";

export function ForgotPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const recoveryToken = searchParams.get("access_token") ?? searchParams.get("token");
  const { locale, isVi } = useI18n();
  const t = getAuthDict(locale).forgot;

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
      setErrorMessage(isVi ? "Email không hợp lệ." : "Please enter a valid email address.");
      return;
    }

    try {
      const res = await forgotMutation.mutateAsync(parsed.data);
      setSuccessMessage(res.message);
    } catch (error) {
      setErrorMessage(error instanceof ApiClientError ? error.message : t.failedError);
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
      setErrorMessage(
        isVi ? "Mật khẩu mới không hợp lệ hoặc không khớp." : "New password is invalid or does not match.",
      );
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
      setErrorMessage(error instanceof ApiClientError ? error.message : t.failedError);
    }
  }

  if (recoveryToken) {
    return (
      <form onSubmit={handleConfirmReset} className="space-y-4" noValidate>
        {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}
        {successMessage ? <Alert variant="success">{successMessage}</Alert> : null}

        <div className="space-y-1.5">
          <Label htmlFor="reset-new-password">{isVi ? "Mật khẩu mới" : "New Password"}</Label>
          <Input
            id="reset-new-password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
          <PasswordStrengthBar password={newPassword} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reset-confirm-password">
            {isVi ? "Xác nhận mật khẩu mới" : "Confirm New Password"}
          </Label>
          <Input
            id="reset-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </div>

        <Button type="submit" className="w-full" disabled={resetMutation.isPending}>
          {resetMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {isVi ? "Đang cập nhật mật khẩu..." : "Updating password..."}
            </>
          ) : isVi ? (
            "Đặt lại mật khẩu"
          ) : (
            "Reset Password"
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
        <Label htmlFor="forgot-email">{t.emailLabel}</Label>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <Button type="submit" className="w-full" disabled={forgotMutation.isPending}>
        {forgotMutation.isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t.submitting}
          </>
        ) : (
          t.submit
        )}
      </Button>

      <p className="text-center text-sm text-text-secondary">
        <Link href="/login" className="font-medium text-primary hover:underline">
          {t.backLogin}
        </Link>
      </p>
    </form>
  );
}
