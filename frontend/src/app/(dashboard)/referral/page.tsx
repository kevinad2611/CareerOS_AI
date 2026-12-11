import type { Metadata } from "next";
import { ReferralWorkspace } from "@/features/growth/components/ReferralWorkspace";

export const metadata: Metadata = {
  title: "Referral Program | CareerOS AI",
};

export default function ReferralPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Referral Rewards Program
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Invite peers to earn +7 Premium days and +5 bonus AI credits per successful referral
        </p>
      </div>
      <ReferralWorkspace />
    </div>
  );
}
