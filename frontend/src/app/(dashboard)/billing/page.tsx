import type { Metadata } from "next";
import { Suspense } from "react";
import { LocalizedPageHeader } from "@/components/shared/LocalizedPageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { BillingWorkspace } from "@/features/subscription/components/BillingWorkspace";

export const metadata: Metadata = {
  title: "Plans & Billing | CareerOS AI",
};

export default function BillingPage() {
  return (
    <div className="space-y-6">
      <LocalizedPageHeader section="billing" />
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <BillingWorkspace />
      </Suspense>
    </div>
  );
}
