import { CheckCircle2, Sparkles } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const FREE_FEATURES = [
  "5 lượt phân tích AI miễn phí mỗi tháng",
  "Trình xây dựng User Profile 5 mục chuẩn hóa",
  "Chấm điểm ATS Score & gợi ý cải thiện CV",
  "1 Portfolio Website công khai + QR Code",
] as const;

const PREMIUM_FEATURES = [
  "Không giới hạn lượt AI (Resume, Roadmap, Skill Gap, Portfolio)",
  "Đầy đủ 4 Template Portfolio chuẩn ngành + Xuất PDF A4",
  "Tự động dự phòng đa mô hình AI (GPT-5 / Claude / Gemini)",
  "Thanh toán tức thì qua VNPay hoặc ví MoMo",
] as const;

export function PricingSection() {
  return (
    <section id="pricing" className="border-t border-border py-16">
      <div className="mb-10 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
          Bảng giá minh bạch cho mọi chặng đường sự nghiệp
        </h2>
        <p className="mt-2 text-sm text-text-secondary">
          Bắt đầu hoàn toàn miễn phí — nâng cấp bất kỳ lúc nào chỉ với 99.000 VNĐ/tháng.
        </p>
      </div>

      <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Free Plan</CardTitle>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-mono text-3xl font-bold">0</span>
              <span className="text-sm text-text-secondary">VNĐ / tháng</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <ul className="space-y-2.5 text-sm text-text-secondary">
              {FREE_FEATURES.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Button variant="outline" className="w-full" asChild>
              <Link href="/register">Bắt đầu miễn phí</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-primary shadow-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Premium Plan</CardTitle>
              <Badge variant="ai" className="gap-1">
                <Sparkles className="h-3 w-3" />
                Phổ biến nhất
              </Badge>
            </div>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-mono text-3xl font-bold text-primary">99.000</span>
              <span className="text-sm text-text-secondary">VNĐ / tháng</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <ul className="space-y-2.5 text-sm text-foreground">
              {PREMIUM_FEATURES.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Button className="w-full" asChild>
              <Link href="/register">Nâng cấp Premium (VNPay / MoMo)</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
