import type { Metadata } from "next";
import { SalaryIntelligenceWorkspace } from "@/features/growth/components/SalaryIntelligenceWorkspace";

export const metadata: Metadata = {
  title: "Salary Intelligence | CareerOS AI",
};

export default function SalaryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Salary Intelligence & Skill ROI
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Market Salary Benchmarks, High-ROI Skills, Promotion Forecast & Negotiation Playbook
        </p>
      </div>
      <SalaryIntelligenceWorkspace />
    </div>
  );
}
