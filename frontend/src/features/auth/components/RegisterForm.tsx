"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiClientError } from "@/lib/api-client";
import { getAuthDict, useI18n } from "@/lib/i18n";
import type { UserClass } from "@/types/api";
import { useRegisterMutation } from "../hooks/use-auth";
import { registerFormSchema, USER_CLASS_OPTIONS } from "../schemas";
import { PasswordStrengthBar } from "./PasswordStrengthBar";

export function RegisterForm() {
  const router = useRouter();
  const registerMutation = useRegisterMutation();
  const { locale } = useI18n();
  const t = getAuthDict(locale).register;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [userClass, setUserClass] = useState<UserClass>("engineer");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = registerFormSchema.safeParse({
      full_name: fullName,
      email,
      user_class: userClass,
      password,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? t.failedError);
      return;
    }

    try {
      const result = await registerMutation.mutateAsync(parsed.data);
      router.push(`/verify-email?email=${encodeURIComponent(result.email)}`);
    } catch (error) {
      setFormError(error instanceof ApiClientError ? error.message : t.failedError);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {formError ? <Alert variant="error">{formError}</Alert> : null}

      <div className="space-y-1.5">
        <Label htmlFor="reg-fullname">{t.fullNameLabel}</Label>
        <Input
          id="reg-fullname"
          placeholder={t.fullNamePlaceholder}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reg-email">{t.emailLabel}</Label>
        <Input
          id="reg-email"
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reg-class">{t.userClassLabel}</Label>
        <select
          id="reg-class"
          value={userClass}
          onChange={(e) => setUserClass(e.target.value as UserClass)}
          className="flex h-10 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {USER_CLASS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reg-password">{t.passwordLabel}</Label>
        <div className="relative">
          <Input
            id="reg-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pr-10"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <PasswordStrengthBar password={password} />
      </div>

      <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
        {registerMutation.isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t.submitting}
          </>
        ) : (
          t.submit
        )}
      </Button>

      <p className="text-center text-sm text-text-secondary">
        {t.haveAccount}{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          {t.loginLink}
        </Link>
      </p>
    </form>
  );
}
