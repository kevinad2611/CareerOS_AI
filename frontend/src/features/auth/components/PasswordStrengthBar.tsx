"use client";

import { cn } from "@/lib/utils";

interface PasswordStrengthBarProps {
  password: string;
}

function evaluateStrength(password: string): { score: number; label: string; color: string } {
  if (!password) {
    return { score: 0, label: "Chưa nhập mật khẩu", color: "bg-border" };
  }
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) && password.length >= 10) score += 1;

  if (score <= 1) return { score: 1, label: "Yếu", color: "bg-error" };
  if (score === 2) return { score: 2, label: "Trung bình", color: "bg-warning" };
  if (score === 3) return { score: 3, label: "Khá mạnh", color: "bg-info" };
  return { score: 4, label: "Rất mạnh", color: "bg-success" };
}

export function PasswordStrengthBar({ password }: PasswordStrengthBarProps) {
  const { score, label, color } = evaluateStrength(password);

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
        Độ mạnh mật khẩu: <span className="font-medium text-foreground">{label}</span>
      </p>
    </div>
  );
}
