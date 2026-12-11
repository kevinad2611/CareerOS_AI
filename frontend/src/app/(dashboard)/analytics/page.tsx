import type { Metadata } from "next";
import { CareerAnalyticsWorkspace } from "@/features/growth/components/CareerAnalyticsWorkspace";

export const metadata: Metadata = {
  title: "Career Analytics | CareerOS AI",
};

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Career Analytics & Growth Score
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Career Health Score, Career Success Score, North Star Sessions, Alerts & Goals
        </p>
      </div>
      <CareerAnalyticsWorkspace />
    </div>
  );
}
