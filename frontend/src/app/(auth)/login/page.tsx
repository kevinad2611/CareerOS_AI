import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthSplitShell } from "@/features/auth/components/AuthSplitShell";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign In | CareerOS AI",
};

export default function LoginPage() {
  return (
    <AuthSplitShell pageKey="login">
      <Suspense fallback={<Skeleton className="h-56 w-full" />}>
        <LoginForm />
      </Suspense>
    </AuthSplitShell>
  );
}
