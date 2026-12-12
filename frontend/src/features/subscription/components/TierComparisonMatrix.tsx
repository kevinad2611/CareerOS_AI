"use client";

import { Check, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { SubscriptionTier } from "../schemas";

type CellValue = boolean | string;

interface MatrixRow {
  labelVi: string;
  labelEn: string;
  values: Record<SubscriptionTier, { vi: CellValue; en: CellValue }>;
}

const MATRIX_ROWS: MatrixRow[] = [
  {
    labelVi: "Hạn mức lượt dùng AI (đếm 1:1)",
    labelEn: "Monthly AI Credits (1:1 Metering)",
    values: {
      free: { vi: "5 lượt / tháng", en: "5 / month" },
      job_hunt_pass: { vi: "Không giới hạn (14 ngày)", en: "Unlimited (14d)" },
      monthly_premium: { vi: "Không giới hạn (30 ngày)", en: "Unlimited (30d)" },
      professional: { vi: "Không giới hạn (30 ngày)", en: "Unlimited (30d)" },
    },
  },
  {
    labelVi: "CV ATS (PDF+DOCX), Chấm JD & AI Cover Letter",
    labelEn: "ATS CV (PDF+DOCX), JD Match & AI Cover Letter",
    values: {
      free: { vi: "Trong 5 lượt", en: "Within 5 credits" },
      job_hunt_pass: { vi: true, en: true },
      monthly_premium: { vi: true, en: true },
      professional: { vi: true, en: true },
    },
  },
  {
    labelVi: "Lộ trình 12 tháng, Skill Gap & Nháp tài liệu",
    labelEn: "12-Month Roadmap, Skill Gap & Deliverable Drafts",
    values: {
      free: { vi: "Trong 5 lượt", en: "Within 5 credits" },
      job_hunt_pass: { vi: true, en: true },
      monthly_premium: { vi: true, en: true },
      professional: { vi: true, en: true },
    },
  },
  {
    labelVi: "Phỏng vấn AI (HR & Technical — Văn bản)",
    labelEn: "AI Mock Interview (HR & Technical — Text)",
    values: {
      free: { vi: "Trong 5 lượt", en: "Within 5 credits" },
      job_hunt_pass: { vi: true, en: true },
      monthly_premium: { vi: true, en: true },
      professional: { vi: true, en: true },
    },
  },
  {
    labelVi: "Phiên bản Portfolio công khai + PDF + QR",
    labelEn: "Public Portfolio Website + PDF + QR",
    values: {
      free: { vi: "1 bản (VI hoặc EN)", en: "1 version (VI or EN)" },
      job_hunt_pass: { vi: "1 bản (VI hoặc EN)", en: "1 version (VI or EN)" },
      monthly_premium: { vi: "2 bản VI & EN độc lập", en: "2 independent VI & EN" },
      professional: { vi: "2 bản VI & EN độc lập", en: "2 independent VI & EN" },
    },
  },
  {
    labelVi: "Tên miền riêng (Custom Domain) & Thống kê Xem/QR",
    labelEn: "Custom Domain (CNAME) & View/QR Pro Analytics",
    values: {
      free: { vi: false, en: false },
      job_hunt_pass: { vi: false, en: false },
      monthly_premium: { vi: true, en: true },
      professional: { vi: true, en: true },
    },
  },
  {
    labelVi: "Nhập & Đồng bộ Hồ sơ LinkedIn (Compare & Sync)",
    labelEn: "LinkedIn Profile Import, Diff & Sync",
    values: {
      free: { vi: false, en: false },
      job_hunt_pass: { vi: false, en: false },
      monthly_premium: { vi: true, en: true },
      professional: { vi: true, en: true },
    },
  },
  {
    labelVi: "Động cơ Gợi ý Khóa học & Chứng chỉ (7 đối tác)",
    labelEn: "Learning & Certification Engine (7 Providers)",
    values: {
      free: { vi: false, en: false },
      job_hunt_pass: { vi: false, en: false },
      monthly_premium: { vi: true, en: true },
      professional: { vi: true, en: true },
    },
  },
  {
    labelVi: "Trí tuệ Lương & Skill ROI (Junior → Lead)",
    labelEn: "Salary Intelligence & Skill ROI (Junior → Lead)",
    values: {
      free: { vi: false, en: false },
      job_hunt_pass: { vi: false, en: false },
      monthly_premium: { vi: true, en: true },
      professional: { vi: true, en: true },
    },
  },
  {
    labelVi: "Phân tích Sự nghiệp (Health, Success, Alerts & Goals)",
    labelEn: "Career Analytics (Health, Success, Alerts & Goals)",
    values: {
      free: { vi: "Chỉ xem Health Score", en: "Health Score preview" },
      job_hunt_pass: { vi: "Chỉ xem Health Score", en: "Health Score preview" },
      monthly_premium: { vi: "Đầy đủ 4 module", en: "Full 4 modules" },
      professional: { vi: "Đầy đủ + Xuất báo cáo", en: "Full + Exec Export" },
    },
  },
  {
    labelVi: "Phỏng vấn Lãnh đạo (Leadership), Giọng nói (Voice) & Cấp Manager",
    labelEn: "Leadership & Voice Interviews + Manager Difficulty",
    values: {
      free: { vi: false, en: false },
      job_hunt_pass: { vi: false, en: false },
      monthly_premium: { vi: false, en: false },
      professional: { vi: true, en: true },
    },
  },
  {
    labelVi: "Khung lương Manager/Director, Dự báo Thăng tiến & Kịch bản Đàm phán",
    labelEn: "Manager/Director Salary, Promotion Forecast & Negotiation",
    values: {
      free: { vi: false, en: false },
      job_hunt_pass: { vi: false, en: false },
      monthly_premium: { vi: false, en: false },
      professional: { vi: true, en: true },
    },
  },
  {
    labelVi: "Xuất Báo cáo Executive Career Analytics (.md) & AI ưu tiên",
    labelEn: "Executive Career Analytics Report (.md) & Top AI Priority",
    values: {
      free: { vi: false, en: false },
      job_hunt_pass: { vi: false, en: false },
      monthly_premium: { vi: false, en: false },
      professional: { vi: true, en: true },
    },
  },
];

interface TierComparisonMatrixProps {
  activeTier: SubscriptionTier;
}

export function TierComparisonMatrix({ activeTier }: TierComparisonMatrixProps) {
  const { isVi } = useI18n();

  const columns: {
    id: SubscriptionTier;
    nameVi: string;
    nameEn: string;
    priceVi: string;
    priceEn: string;
  }[] = [
    { id: "free", nameVi: "Miễn phí", nameEn: "Free", priceVi: "0đ", priceEn: "0 VND" },
    { id: "job_hunt_pass", nameVi: "Săn việc 14 ngày", nameEn: "14-Day Pass", priceVi: "49k", priceEn: "49k" },
    { id: "monthly_premium", nameVi: "Premium Tháng", nameEn: "Monthly Premium", priceVi: "99k", priceEn: "99k" },
    { id: "professional", nameVi: "Professional", nameEn: "Professional", priceVi: "299k", priceEn: "299k" },
  ];

  function renderCell(val: CellValue) {
    if (val === true) {
      return (
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-success/15 text-success">
          <Check className="h-3.5 w-3.5" aria-label={isVi ? "Có" : "Included"} />
        </span>
      );
    }
    if (val === false) {
      return (
        <span className="inline-flex h-5 w-5 items-center justify-center text-text-muted/60">
          <Minus className="h-3.5 w-3.5" aria-label={isVi ? "Không bao gồm" : "Not included"} />
        </span>
      );
    }
    return <span className="text-[11px] font-medium text-foreground">{val}</span>;
  }

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          {isVi
            ? "Bảng so sánh chi tiết quyền lợi 4 gói dịch vụ"
            : "Detailed 4-Tier Feature Comparison Matrix"}
        </CardTitle>
        <p className="text-xs text-text-secondary">
          {isVi
            ? "Mọi quyền lợi dưới đây được thực thi đồng bộ giữa Backend API và giao diện — minh bạch tuyệt đối từng tính năng."
            : "Every entitlement below is enforced synchronously across backend APIs and the UI with zero ambiguity."}
        </p>
      </CardHeader>
      <CardContent className="w-full max-w-full overflow-x-auto p-0 sm:p-6 sm:pt-0">
        <table className="w-full min-w-[680px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-surface-muted/50">
              <th className="px-3 py-3 font-semibold text-foreground">
                {isVi ? "Tính năng & Quyền lợi" : "Feature & Entitlement"}
              </th>
              {columns.map((col) => (
                <th
                  key={col.id}
                  className={cn(
                    "px-3 py-3 text-center font-semibold",
                    activeTier === col.id ? "bg-primary-soft/80 text-primary" : "text-foreground",
                  )}
                >
                  <div className="flex flex-col items-center gap-1">
                    <span>{isVi ? col.nameVi : col.nameEn}</span>
                    <span className="font-mono text-[11px] font-normal text-text-secondary">
                      {isVi ? col.priceVi : col.priceEn}
                    </span>
                    {activeTier === col.id ? (
                      <Badge variant="ai" className="text-[10px]">
                        {isVi ? "Gói của bạn" : "Current"}
                      </Badge>
                    ) : null}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {MATRIX_ROWS.map((row) => (
              <tr key={row.labelEn} className="hover:bg-surface-muted/30">
                <td className="px-3 py-2.5 font-medium text-foreground">
                  {isVi ? row.labelVi : row.labelEn}
                </td>
                {columns.map((col) => (
                  <td
                    key={col.id}
                    className={cn(
                      "px-3 py-2.5 text-center",
                      activeTier === col.id && "bg-primary-soft/35",
                    )}
                  >
                    {renderCell(isVi ? row.values[col.id].vi : row.values[col.id].en)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
