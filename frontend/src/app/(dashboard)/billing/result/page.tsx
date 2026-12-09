import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { PaymentResultCard } from "@/features/subscription/components/PaymentResultCard";

export const metadata: Metadata = {
  title: "Kết quả thanh toán | CareerOS AI",
};

export default function BillingResultPage() {
  return (
    <div className="py-10">
      <Suspense fallback={<Skeleton className="mx-auto h-64 max-w-md" />}>
        <PaymentResultCard />
      </Suspense>
    </div>
  );
}
