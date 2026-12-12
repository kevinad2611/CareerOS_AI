"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CareerTaxonomySelector } from "@/features/profile/components/CareerTaxonomySelector";
import { deriveLegacyUserClass } from "@/features/profile/taxonomy";
import { ApiClientError } from "@/lib/api-client";
import { getAuthDict, useI18n } from "@/lib/i18n";
import { useRegisterMutation } from "../hooks/use-auth";
import { registerFormSchema } from "../schemas";
import { PasswordStrengthBar } from "./PasswordStrengthBar";

export function RegisterForm() {
  const router = useRouter();
  const registerMutation = useRegisterMutation();
  const { locale } = useI18n();
  const t = getAuthDict(locale).register;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [groupCode, setGroupCode] = useState<string | null>("tech-data");
  const [sectorCode, setSectorCode] = useState<string | null>(null);
  const [specCode, setSpecCode] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref && ref.trim()) {
      setReferralCode(ref.trim().toUpperCase());
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!groupCode) {
      setFormError(t.industryRequired);
      return;
    }

    const parsed = registerFormSchema.safeParse({
      full_name: fullName,
      email,
      user_class: deriveLegacyUserClass(groupCode, sectorCode, specCode),
      industry_group_code: groupCode,
      industry_sector_code: sectorCode,
      specialization_code: specCode,
      referral_code: referralCode.trim() || undefined,
      password,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? t.failedError);
      return;
    }

    try {
      const result = await registerMutation.mutateAsync(parsed.data);
      const params = new URLSearchParams({ email: result.email });
      if (result.industry_group_code) params.set("group", result.industry_group_code);
      if (result.industry_sector_code) params.set("sector", result.industry_sector_code);
      if (result.specialization_code) params.set("spec", result.specialization_code);
      router.push(`/verify-email?${params.toString()}`);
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

      <CareerTaxonomySelector
        idPrefix="reg-tax"
        layout="stacked"
        requiredGroup
        showClear={false}
        groupCode={groupCode}
        sectorCode={sectorCode}
        specCode={specCode}
        onChange={(patch) => {
          setGroupCode(patch.industry_group_code);
          setSectorCode(patch.industry_sector_code);
          setSpecCode(patch.specialization_code);
        }}
      />

      <div className="space-y-1.5">
        <Label htmlFor="reg-referral">
          {locale === "vi" ? "Mã giới thiệu (tùy chọn · +3 lượt AI)" : "Referral Code (Optional · +3 AI credits)"}
        </Label>
        <Input
          id="reg-referral"
          placeholder="CAREER-XXXXXX"
          value={referralCode}
          onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
          className="font-mono uppercase"
        />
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
            aria-label={
              showPassword
                ? locale === "vi"
                  ? "Ẩn mật khẩu"
                  : "Hide password"
                : locale === "vi"
                  ? "Hiện mật khẩu"
                  : "Show password"
            }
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
