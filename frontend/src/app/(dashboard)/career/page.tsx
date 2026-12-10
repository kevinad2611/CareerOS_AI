import type { Metadata } from "next";
import { LocalizedPageHeader } from "@/components/shared/LocalizedPageHeader";
import { CareerCoachWorkspace } from "@/features/career/components/CareerCoachWorkspace";

export const metadata: Metadata = {
  title: "AI Career Coach | CareerOS AI",
};

export default function CareerPage() {
  return (
    <div className="space-y-6">
      <LocalizedPageHeader section="career" />
      <CareerCoachWorkspace />
    </div>
  );
}
