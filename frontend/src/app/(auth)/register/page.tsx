import type { Metadata } from "next";
import { AuthSplitShell } from "@/features/auth/components/AuthSplitShell";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account | CareerOS AI",
};

export default function RegisterPage() {
  return (
    <AuthSplitShell pageKey="register">
      <RegisterForm />
    </AuthSplitShell>
  );
}
