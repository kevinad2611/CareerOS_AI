import type { Metadata } from "next";
import { LocalizedPageHeader } from "@/components/shared/LocalizedPageHeader";
import { ProfileBuilder } from "@/features/profile/components/ProfileBuilder";

export const metadata: Metadata = {
  title: "Profile | CareerOS AI",
};

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <LocalizedPageHeader section="profile" />
      <ProfileBuilder />
    </div>
  );
}
