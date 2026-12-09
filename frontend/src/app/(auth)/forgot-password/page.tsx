import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthSplitShell } from "@/features/auth/components/AuthSplitShell";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Khôi phục mật khẩu | CareerOS AI",
};

export default function ForgotPasswordPage() {
  return (
    <AuthSplitShell
      title="Khôi phục mật khẩu"
      subtitle="Nhập email đăng ký để nhận liên kết đặt lại mật khẩu an toàn."
    >
      <Suspense fallback={<Skeleton className="h-44 w-full" />}>
        <ForgotPasswordForm />
      </Suspense>
    </AuthSplitShell>
  );
}
