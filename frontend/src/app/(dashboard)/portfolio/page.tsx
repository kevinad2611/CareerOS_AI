import type { Metadata } from "next";
import { PortfolioBuilderWorkspace } from "@/features/portfolio/components/PortfolioBuilderWorkspace";

export const metadata: Metadata = {
  title: "AI Portfolio Generator | CareerOS AI",
};

export default function PortfolioPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
          AI Portfolio Generator
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Xuất bản Website Portfolio công khai, PDF chuẩn in ấn và QR Code với 4 template chuyên ngành.
        </p>
      </div>
      <PortfolioBuilderWorkspace />
    </div>
  );
}
