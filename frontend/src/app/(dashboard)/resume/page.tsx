import type { Metadata } from "next";
import { ResumeAnalyzerWorkspace } from "@/features/resume/components/ResumeAnalyzerWorkspace";

export const metadata: Metadata = {
  title: "AI Resume Analyzer | CareerOS AI",
};

export default function ResumePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
          AI Resume Analyzer
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Đo điểm ATS Score (0–100), trích xuất kỹ năng và nhận đề xuất tối ưu CV trong dưới 10 giây.
        </p>
      </div>
      <ResumeAnalyzerWorkspace />
    </div>
  );
}
