"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const ROLE_SHOWCASES = [
  {
    id: "it_support",
    label: "IT Support",
    challenge: "CV thiên về mô tả xử lý sự cố hàng ngày, khó bứt phá lên Cloud/Security.",
    outcome: "Chuẩn hóa SLA định lượng, vạch lộ trình 12 tháng lên Cloud Security Engineer.",
    template: "Template: IT Professional",
    certs: ["CompTIA Security+", "AWS SAA"],
  },
  {
    id: "ot_engineer",
    label: "OT Engineer",
    challenge: "Kinh nghiệm SCADA/PLC hiện trường khó khớp từ khóa ATS doanh nghiệp quốc tế.",
    outcome: "Dịch kinh nghiệm OT sang chuẩn IEC 62443 và lộ trình OT/ICS Security Architect.",
    template: "Template: Engineer",
    certs: ["ISA/IEC 62443", "GICSP"],
  },
  {
    id: "data_analyst",
    label: "Data Analyst",
    challenge: "Khó chứng minh chiều sâu kỹ thuật SQL/BI/Python và tác động doanh thu.",
    outcome: "Phát hiện Skill Gap sang Analytics Engineer & xuất Portfolio trưng bày KPI.",
    template: "Template: Data Analyst",
    certs: ["Microsoft PL-300", "dbt Analytics"],
  },
  {
    id: "engineer",
    label: "Engineer",
    challenge: "Thiếu cấu trúc nhấn mạnh kiến trúc hệ thống, hiệu năng và dự án cá nhân.",
    outcome: "Tối ưu CV chuẩn ATS + lộ trình Staff/Platform Engineer + Portfolio kèm GitHub.",
    template: "Template: Engineer",
    certs: ["AWS SAP", "CKAD"],
  },
  {
    id: "it_manager",
    label: "IT Manager",
    challenge: "Cần chuyển dịch ngôn ngữ CV sang quản trị ngân sách, team và chiến lược IT.",
    outcome: "Biên tập Portfolio phong cách lãnh đạo kèm PDF & QR Code chia sẻ khi networking.",
    template: "Template: Manager",
    certs: ["PMP", "ITIL 4", "CISM"],
  },
] as const;

export function TargetRolesTabs() {
  const [selectedId, setSelectedId] = useState<string>(ROLE_SHOWCASES[0].id);
  const current = ROLE_SHOWCASES.find((r) => r.id === selectedId) ?? ROLE_SHOWCASES[0];

  return (
    <section id="roles" className="py-16">
      <div className="mb-8 space-y-2">
        <h2 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
          Thiết kế riêng cho 5 nhóm nhân sự Công nghệ &amp; Kỹ thuật
        </h2>
        <p className="text-sm text-text-secondary">
          Dữ liệu chuẩn hóa theo từng vai trò giúp kết quả AI chính xác, không chung chung.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-3">
        {ROLE_SHOWCASES.map((role) => (
          <button
            key={role.id}
            type="button"
            onClick={() => setSelectedId(role.id)}
            className={cn(
              "min-h-[42px] whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              selectedId === role.id
                ? "bg-primary text-white"
                : "border border-border bg-surface text-text-secondary hover:text-foreground",
            )}
          >
            {role.label}
          </button>
        ))}
      </div>

      <Card className="mt-4">
        <CardContent className="grid gap-6 p-6 md:grid-cols-2">
          <div className="space-y-3">
            <Badge variant="outline">{current.label}</Badge>
            <h3 className="text-lg font-semibold text-foreground">Bài toán thường gặp</h3>
            <p className="text-sm text-text-secondary">{current.challenge}</p>
          </div>
          <div className="space-y-3">
            <Badge variant="ai">{current.template}</Badge>
            <h3 className="text-lg font-semibold text-foreground">Đầu ra từ CareerOS AI</h3>
            <p className="text-sm text-text-secondary">{current.outcome}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {current.certs.map((cert) => (
                <Badge key={cert} variant="default" className="font-mono">
                  {cert}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
