import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { Providers } from "@/components/providers";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  variable: "--font-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CareerOS AI — Nền tảng AI phát triển sự nghiệp IT & Engineering",
  description:
    "Phân tích CV chuẩn ATS trong dưới 10 giây, xây dựng lộ trình 12 tháng, phân tích Skill Gap và xuất bản Portfolio Website + PDF + QR Code.",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="vi"
      className={`${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen font-sans">
        <Providers>
          {children}
          <Toaster position="bottom-right" richColors closeButton duration={4000} />
        </Providers>
      </body>
    </html>
  );
}
