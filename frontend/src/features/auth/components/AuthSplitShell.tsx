import { CheckCircle2, Sparkles } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";

interface AuthSplitShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

const HIGHLIGHTS = [
  "Chấm điểm ATS Score & gợi ý cải thiện CV trong dưới 10 giây",
  "Lộ trình sự nghiệp 12 tháng kèm Skill Gap cho 5 nhóm ngành IT/Engineering",
  "Xuất bản Portfolio Website công khai, PDF chuẩn in ấn và QR Code",
] as const;

export function AuthSplitShell({ title, subtitle, children }: AuthSplitShellProps) {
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
              AI Career Platform · MVP 1.0
            </Badge>
            <h2 className="text-3xl font-bold leading-tight">
              Tăng tốc lộ trình nghề nghiệp công nghệ bằng dữ liệu và AI
            </h2>
            <ul className="space-y-4 pt-2 text-sm text-slate-300">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <blockquote className="rounded-xl border border-white/10 bg-white/5 p-5 text-sm text-slate-200">
          &ldquo;Sau 15 phút dùng CareerOS AI, mình nâng điểm ATS CV từ 64 lên 89 và có rõ kế hoạch
          12 tháng từ IT Support lên Cloud Security Engineer.&rdquo;
          <footer className="mt-3 text-xs text-slate-400">
            Minh Quân — Systems &amp; Cloud Engineer
          </footer>
        </blockquote>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7">
        <div className="mb-8 flex items-center gap-2 lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2 text-lg font-bold text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            CareerOS AI
          </Link>
        </div>

        <div className="w-full max-w-[420px] rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          <div className="mb-6 space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
            <p className="text-sm text-text-secondary">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
