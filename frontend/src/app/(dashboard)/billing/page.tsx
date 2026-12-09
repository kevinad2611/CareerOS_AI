import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { BillingWorkspace } from "@/features/subscription/components/BillingWorkspace";

export const metadata: Metadata = {
  title: "Gói & Thanh toán | CareerOS AI",
};

export default function BillingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
          Gói dịch vụ &amp; Thanh toán
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Quản lý hạn mức AI hàng tháng và nâng cấp Premium 99.000 VNĐ/tháng qua VNPay hoặc MoMo.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <BillingWorkspace />
      </Suspense>
    </div>
  );
}
