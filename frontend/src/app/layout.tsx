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
  title: "CareerOS AI — AI Career Platform for IT & Engineering",
  description:
    "ATS Resume Analysis in under 10s, 12-Month Career Roadmap, Skill Gap Analysis, and Bilingual VI/EN Portfolio Website + PDF + QR Code.",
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
