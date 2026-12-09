import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthSplitShell } from "@/features/auth/components/AuthSplitShell";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Đăng nhập | CareerOS AI",
};

export default function LoginPage() {
  return (
    <AuthSplitShell
      title="Đăng nhập"
      subtitle="Tiếp tục tối ưu CV, lộ trình 12 tháng và Portfolio sự nghiệp của bạn."
    >
      <Suspense fallback={<Skeleton className="h-56 w-full" />}>
        <LoginForm />
      </Suspense>
    </AuthSplitShell>
  );
}
