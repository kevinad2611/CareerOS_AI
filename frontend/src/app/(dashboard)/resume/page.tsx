import type { Metadata } from "next";
import { Suspense } from "react";
import { LocalizedPageHeader } from "@/components/shared/LocalizedPageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { ResumeAnalyzerWorkspace } from "@/features/resume/components/ResumeAnalyzerWorkspace";

export const metadata: Metadata = {
  title: "AI Resume Analyzer | CareerOS AI",
};

export default function ResumePage() {
  return (
    <div className="space-y-6">
      <LocalizedPageHeader section="resume" />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <ResumeAnalyzerWorkspace />
      </Suspense>
    </div>
  );
}
