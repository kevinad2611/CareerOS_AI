import type { Metadata } from "next";
import { LocalizedPageHeader } from "@/components/shared/LocalizedPageHeader";
import { InterviewCoachWorkspace } from "@/features/growth/components/InterviewCoachWorkspace";

export const metadata: Metadata = {
  title: "Phỏng vấn AI | CareerOS AI",
};

export default function InterviewPage() {
  return (
    <div className="space-y-6">
      <LocalizedPageHeader
        titleVi="Phỏng vấn mô phỏng AI"
        titleEn="AI Interview Coach"
        subtitleVi="Luyện phỏng vấn vòng HR, Chuyên môn, Lãnh đạo & Giọng nói kèm chấm điểm Rubric 4 tiêu chí và Kế hoạch cải thiện."
        subtitleEn="HR · Technical · Leadership · Voice Mock Interview (Web Speech API) + AI Rubric Scoring"
      />
      <InterviewCoachWorkspace />
    </div>
  );
}
