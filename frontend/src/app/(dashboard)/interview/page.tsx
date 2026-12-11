import type { Metadata } from "next";
import { InterviewCoachWorkspace } from "@/features/growth/components/InterviewCoachWorkspace";

export const metadata: Metadata = {
  title: "AI Interview Coach | CareerOS AI",
};

export default function InterviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          AI Interview Coach
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          HR · Technical · Leadership · Voice Mock Interview (Web Speech API) + AI Rubric Scoring
        </p>
      </div>
      <InterviewCoachWorkspace />
    </div>
  );
}
