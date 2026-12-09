import type { Metadata } from "next";
import { AuthSplitShell } from "@/features/auth/components/AuthSplitShell";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export const metadata: Metadata = {
  title: "Đăng ký tài khoản | CareerOS AI",
};

export default function RegisterPage() {
  return (
    <AuthSplitShell
      title="Tạo tài khoản miễn phí"
      subtitle="Bắt đầu với 5 lượt phân tích AI miễn phí mỗi tháng — không cần thẻ thanh toán."
    >
      <RegisterForm />
    </AuthSplitShell>
  );
}
