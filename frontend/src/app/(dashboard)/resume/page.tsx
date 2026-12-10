import type { Metadata } from "next";
import { LocalizedPageHeader } from "@/components/shared/LocalizedPageHeader";
import { ResumeAnalyzerWorkspace } from "@/features/resume/components/ResumeAnalyzerWorkspace";

export const metadata: Metadata = {
  title: "AI Resume Analyzer | CareerOS AI",
};

export default function ResumePage() {
  return (
    <div className="space-y-6">
      <LocalizedPageHeader section="resume" />
      <ResumeAnalyzerWorkspace />
    </div>
  );
}
