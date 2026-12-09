import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthSplitShell } from "@/features/auth/components/AuthSplitShell";
import { VerifyEmailCard } from "@/features/auth/components/VerifyEmailCard";

export const metadata: Metadata = {
  title: "Xác thực email | CareerOS AI",
};

export default function VerifyEmailPage() {
  return (
    <AuthSplitShell
      title="Xác thực địa chỉ email"
      subtitle="Nhập mã xác thực trong hộp thư để kích hoạt tài khoản CareerOS AI."
    >
      <Suspense fallback={<Skeleton className="h-56 w-full" />}>
        <VerifyEmailCard />
      </Suspense>
    </AuthSplitShell>
  );
}
