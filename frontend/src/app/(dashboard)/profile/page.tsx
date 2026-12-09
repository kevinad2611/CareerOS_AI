import type { Metadata } from "next";
import { ProfileBuilder } from "@/features/profile/components/ProfileBuilder";

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân | CareerOS AI",
};

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
          User Profile Builder
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Dữ liệu hồ sơ là nguồn chuẩn cho AI Career Coach và AI Portfolio Generator.
        </p>
      </div>
      <ProfileBuilder />
    </div>
  );
}
