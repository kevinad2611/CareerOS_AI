import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthSplitShell } from "@/features/auth/components/AuthSplitShell";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password | CareerOS AI",
};

export default function ForgotPasswordPage() {
  return (
    <AuthSplitShell pageKey="forgot">
      <Suspense fallback={<Skeleton className="h-44 w-full" />}>
        <ForgotPasswordForm />
      </Suspense>
    </AuthSplitShell>
  );
}
