import type { Metadata } from "next";
import { CareerCoachWorkspace } from "@/features/career/components/CareerCoachWorkspace";

export const metadata: Metadata = {
  title: "AI Career Coach | CareerOS AI",
};

export default function CareerPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
          AI Career Coach
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Hoạch định 12-Month Career Roadmap (≥ 12 hành động), phân tích Skill Gap và đề xuất chứng chỉ mục tiêu.
        </p>
      </div>
      <CareerCoachWorkspace />
    </div>
  );
}
