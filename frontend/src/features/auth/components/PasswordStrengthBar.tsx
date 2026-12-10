"use client";

import { getAuthDict, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface PasswordStrengthBarProps {
  password: string;
}

export function PasswordStrengthBar({ password }: PasswordStrengthBarProps) {
  const { locale } = useI18n();
  const t = getAuthDict(locale).register;

  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) && password.length >= 10) score += 1;

  const color =
    score === 0
      ? "bg-border"
      : score === 1
        ? "bg-error"
        : score === 2
          ? "bg-warning"
          : score === 3
            ? "bg-info"
            : "bg-success";

  const label =
    score === 0
      ? locale === "vi"
        ? "Chưa nhập mật khẩu"
        : "Not entered"
      : t.strengthLevels[Math.min(3, score - 1)];

  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={cn(
              "h-1.5 rounded-full transition-colors",
              level <= score ? color : "bg-surface-muted",
            )}
          />
        ))}
      </div>
      <p className="text-xs text-text-secondary">
        {t.strengthLabel} <span className="font-medium text-foreground">{label}</span>
      </p>
    </div>
  );
}
