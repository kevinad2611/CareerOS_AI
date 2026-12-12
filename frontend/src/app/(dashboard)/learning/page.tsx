import type { Metadata } from "next";
import { LocalizedPageHeader } from "@/components/shared/LocalizedPageHeader";
import { LearningEngineWorkspace } from "@/features/growth/components/LearningEngineWorkspace";

export const metadata: Metadata = {
  title: "Học tập & Chứng chỉ | CareerOS AI",
};

export default function LearningPage() {
  return (
    <div className="space-y-6">
      <LocalizedPageHeader
        titleVi="Động cơ Gợi ý Học tập & Chứng chỉ"
        titleEn="Learning & Certification Engine"
        subtitleVi="Khóa học, chứng chỉ quốc tế và dự án thực hành chọn lọc từ Microsoft Learn, Coursera, Udemy, AWS, Google, DataCamp & Pluralsight."
        subtitleEn="Curated courses, certifications & projects from Microsoft Learn, Coursera, Udemy, AWS Skill Builder & Google"
      />
      <LearningEngineWorkspace />
    </div>
  );
}
