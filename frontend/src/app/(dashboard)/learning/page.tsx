import type { Metadata } from "next";
import { LearningEngineWorkspace } from "@/features/growth/components/LearningEngineWorkspace";

export const metadata: Metadata = {
  title: "Learning & Certifications | CareerOS AI",
};

export default function LearningPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Learning & Certification Engine
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Microsoft Learn · Coursera · Udemy · AWS Skill Builder · Google Career Certificates
        </p>
      </div>
      <LearningEngineWorkspace />
    </div>
  );
}
