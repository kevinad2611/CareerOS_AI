"use client";

import { CheckCircle2, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface UpgradePaywallModalProps {
  open: boolean;
  onClose: () => void;
  reason?: string;
}

const PREMIUM_PERKS = [
  "Không giới hạn phân tích CV chuẩn ATS (GPT-5 / Claude)",
  "Không giới hạn tạo 12-Month Career Roadmap & Skill Gap",
  "Đầy đủ 4 mẫu Portfolio Website + Xuất PDF + QR Code",
  "Thanh toán linh hoạt qua VNPay hoặc ví MoMo",
] as const;

export function UpgradePaywallModal({
  open,
  onClose,
  reason = "Bạn đã sử dụng hết 5 lượt AI miễn phí trong tháng này.",
}: UpgradePaywallModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/60 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md p-1.5 text-text-muted hover:bg-surface-muted hover:text-foreground"
          aria-label="Đóng hộp thoại"
        >
          <X className="h-4 w-4" />
        </button>

        <Badge variant="ai" className="gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          CareerOS Premium
        </Badge>
        <h2 id="paywall-title" className="mt-3 text-xl font-bold text-foreground">
          Mở khóa AI không giới hạn
        </h2>
        <p className="mt-1.5 text-sm text-text-secondary">{reason}</p>

        <div className="mt-5 rounded-xl border border-primary/20 bg-primary-soft p-4">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-3xl font-bold text-foreground">99.000</span>
            <span className="text-sm font-medium text-text-secondary">VNĐ / tháng</span>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-foreground">
            {PREMIUM_PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <Button asChild className="w-full" size="lg">
            <Link href="/billing?gateway=vnpay">Nâng cấp ngay (VNPay / MoMo)</Link>
          </Button>
          <Button type="button" variant="ghost" onClick={onClose} className="w-full">
            Để sau
          </Button>
        </div>
      </div>
    </div>
  );
}
