import type { Metadata } from "next";
import { CareerDashboard } from "@/features/dashboard/components/CareerDashboard";

export const metadata: Metadata = {
  title: "Career Dashboard | CareerOS AI",
};

export default function DashboardPage() {
  return <CareerDashboard />;
}
