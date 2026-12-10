import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthSplitShell } from "@/features/auth/components/AuthSplitShell";
import { VerifyEmailCard } from "@/features/auth/components/VerifyEmailCard";

export const metadata: Metadata = {
  title: "Verify Email | CareerOS AI",
};

export default function VerifyEmailPage() {
  return (
    <AuthSplitShell pageKey="verify">
      <Suspense fallback={<Skeleton className="h-56 w-full" />}>
        <VerifyEmailCard />
      </Suspense>
    </AuthSplitShell>
  );
}
