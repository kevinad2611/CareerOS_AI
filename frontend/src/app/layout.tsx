import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { Providers } from "@/components/providers";
import { getServerLocale } from "@/lib/i18n/server";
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
  title: "CareerOS AI — Nền tảng AI Phát triển Sự nghiệp Đa ngành",
  description:
    "Phân tích CV chuẩn ATS dưới 10s, Lộ trình sự nghiệp 12 tháng, Phỏng vấn AI, Trí tuệ Lương và Portfolio song ngữ VI/EN + PDF + QR Code cho 4 Nhóm ngành lớn.",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const initialLocale = await getServerLocale();

  return (
    <html
      lang={initialLocale}
      className={`${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen font-sans">
        <Providers initialLocale={initialLocale}>
          {children}
          <Toaster position="bottom-right" richColors closeButton duration={4000} />
        </Providers>
      </body>
    </html>
  );
}
