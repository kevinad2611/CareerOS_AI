"use client";

import { Languages } from "lucide-react";
import type { Locale } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

interface OutputLanguageSelectorProps {
  id: string;
  label: string;
  helperText?: string;
  value: Locale;
  onChange: (lang: Locale) => void;
  disabled?: boolean;
}

export function OutputLanguageSelector({
  id,
  label,
  helperText,
  value,
  onChange,
  disabled = false,
}: OutputLanguageSelectorProps) {
  const labelId = `${id}-label`;
  return (
    <div className="space-y-1.5">
      <span
        id={labelId}
        className="inline-flex items-center gap-1.5 text-sm font-medium leading-none text-foreground"
      >
        <Languages className="h-3.5 w-3.5 text-primary" />
        {label}
      </span>
      <div
        id={id}
        role="radiogroup"
        aria-labelledby={labelId}
        className="grid grid-cols-2 gap-2"
      >
        <button
          type="button"
          role="radio"
          aria-checked={value === "vi"}
          disabled={disabled}
          onClick={() => onChange("vi")}
          className={cn(
            "flex h-10 items-center justify-center rounded-lg border px-3 text-xs font-semibold transition-all disabled:opacity-50",
            value === "vi"
              ? "border-primary bg-primary-soft text-primary ring-2 ring-primary/25"
              : "border-border bg-surface text-text-secondary hover:border-primary/40 hover:text-foreground",
          )}
        >
          🇻🇳 Tiếng Việt (VI)
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={value === "en"}
          disabled={disabled}
          onClick={() => onChange("en")}
          className={cn(
            "flex h-10 items-center justify-center rounded-lg border px-3 text-xs font-semibold transition-all disabled:opacity-50",
            value === "en"
              ? "border-primary bg-primary-soft text-primary ring-2 ring-primary/25"
              : "border-border bg-surface text-text-secondary hover:border-primary/40 hover:text-foreground",
          )}
        >
          🇬🇧 English (EN)
        </button>
      </div>
      {helperText ? <p className="text-xs text-text-muted">{helperText}</p> : null}
    </div>
  );
}
