import { ArrowRight, Compass, FileText, Globe, Sparkles, Upload } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HeroPreviewCard } from "@/features/marketing/components/HeroPreviewCard";
import { LandingNavbar } from "@/features/marketing/components/LandingNavbar";
import { PricingSection } from "@/features/marketing/components/PricingSection";
import { TargetRolesTabs } from "@/features/marketing/components/TargetRolesTabs";

const WORKFLOW_STEPS = [
  {
    icon: Upload,
    step: "01",
    title: "Upload Resume",
    description: "Tải lên CV PDF/DOCX an toàn lên Cloudflare R2, tự động bóc tách cấu trúc.",
  },
  {
    icon: FileText,
    step: "02",
    title: "AI Analysis (<10s)",
    description: "Chấm điểm ATS 0–100, trích xuất kỹ năng, điểm mạnh/yếu và gợi ý sửa cụ thể.",
  },
  {
    icon: Compass,
    step: "03",
    title: "12-Month Roadmap",
    description: "Lộ trình 4 quý tối thiểu 12 hành động kèm phân tích Skill Gap & chứng chỉ.",
  },
  {
    icon: Globe,
    step: "04",
    title: "Portfolio + PDF + QR",
    description: "Xuất bản Website Portfolio công khai, file PDF A4 và mã QR chia sẻ ngay.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNavbar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="grid items-center gap-10 py-14 lg:grid-cols-12 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <Badge variant="ai" className="gap-1.5 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" />
              AI Career Platform cho nhân sự IT &amp; Engineering
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight text-foreground lg:text-5xl">
              Từ CV chuẩn ATS đến lộ trình 12 tháng và Portfolio chuyên nghiệp
            </h1>
            <p className="max-w-2xl text-base text-text-secondary">
              Vòng lặp phát triển sự nghiệp khép kín bằng AI giúp nhân sự IT Support, OT Engineer,
              Data Analyst, Engineer và IT Manager định vị chính xác năng lực và thăng tiến nhanh hơn.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/register">
                  Phân tích CV miễn phí
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a href="#pricing">Xem gói Premium 99k</a>
              </Button>
            </div>
            <p className="text-xs text-text-muted">
              Tặng ngay 5 lượt AI miễn phí mỗi tháng · Không cần thẻ tín dụng · Hỗ trợ VNPay &amp; MoMo
            </p>
          </div>

          <div className="lg:col-span-5">
            <HeroPreviewCard />
          </div>
        </section>

        <section id="features" className="border-t border-border py-14">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step}>
                  <CardHeader className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-text-muted">
                        STEP {item.step}
                      </span>
                    </div>
                    <CardTitle className="text-base">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-text-secondary">{item.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <TargetRolesTabs />
        <PricingSection />
      </main>

      <footer className="border-t border-border bg-surface py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-text-secondary sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} CareerOS AI. Nền tảng phát triển sự nghiệp IT &amp; Engineering.</p>
          <div className="flex gap-5">
            <Link href="/login" className="hover:text-foreground">
              Đăng nhập
            </Link>
            <Link href="/register" className="hover:text-foreground">
              Đăng ký
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
