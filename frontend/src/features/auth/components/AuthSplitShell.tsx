"use client";

import { CheckCircle2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { Badge } from "@/components/ui/badge";
import { getAuthDict, useI18n } from "@/lib/i18n";

type AuthPageKey = "login" | "register" | "verify" | "forgot";

interface AuthSplitShellProps {
  pageKey: AuthPageKey;
  children: ReactNode;
}

export function AuthSplitShell({ pageKey, children }: AuthSplitShellProps) {
  const { locale } = useI18n();
  const dict = getAuthDict(locale);
  const meta =
    pageKey === "login"
      ? { title: dict.login.title, subtitle: dict.login.subtitle }
      : pageKey === "register"
        ? { title: dict.register.title, subtitle: dict.register.subtitle }
        : pageKey === "verify"
          ? { title: dict.verify.title, subtitle: dict.verify.instructions }
          : { title: dict.forgot.title, subtitle: dict.forgot.subtitle };

  useEffect(() => {
    document.title = `${meta.title} | CareerOS AI`;
  }, [meta.title]);

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-12">
      <aside className="hidden flex-col justify-between bg-secondary p-10 text-white lg:col-span-5 lg:flex">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-lg font-bold">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            CareerOS AI
          </Link>
          <div className="mt-14 space-y-6">
            <Badge variant="ai" className="bg-ai-accent/20 text-purple-200">
              {locale === "vi"
                ? "Nền tảng Phát triển Sự nghiệp bằng AI"
                : "Personal AI Career Operating System"}
            </Badge>
            <h2 className="text-3xl font-bold leading-tight">{dict.split.headline}</h2>
            <p className="text-sm text-slate-300">{dict.split.subheadline}</p>
            <ul className="space-y-4 pt-2 text-sm text-slate-300">
              {dict.split.bullets.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Link href="/" className="text-xs font-medium text-slate-300 hover:text-white">
          {dict.split.backHome}
        </Link>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7">
        <div
          className={`mb-6 flex w-full items-center justify-between ${pageKey === "register" ? "max-w-[460px]" : "max-w-[420px]"}`}
        >
          <Link href="/" className="inline-flex items-center gap-2 text-base font-bold text-foreground lg:invisible">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            CareerOS AI
          </Link>
          <LanguageSwitcher />
        </div>

        <div
          className={`w-full rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8 ${pageKey === "register" ? "max-w-[460px]" : "max-w-[420px]"}`}
        >
          <div className="mb-6 space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{meta.title}</h1>
            <p className="text-sm text-text-secondary">{meta.subtitle}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
