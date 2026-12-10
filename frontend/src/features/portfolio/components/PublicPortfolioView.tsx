"use client";

import Link from "next/link";
import { useState } from "react";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { getPortfolioDict, type Locale } from "@/lib/i18n";
import type { PublicPortfolio } from "../schemas";
import { PortfolioRenderer } from "./PortfolioRenderer";

interface PublicPortfolioViewProps {
  portfolio: PublicPortfolio;
  initialLanguage: Locale;
}

export function PublicPortfolioView({
  portfolio,
  initialLanguage,
}: PublicPortfolioViewProps) {
  const [viewLang, setViewLang] = useState<Locale>(initialLanguage);
  const t = getPortfolioDict(viewLang).publicPage;

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex items-center justify-end gap-2">
          <span className="text-xs text-text-muted">{t.languageLabel}:</span>
          <LanguageSwitcher value={viewLang} onChange={setViewLang} />
        </div>

        <PortfolioRenderer
          fullName={portfolio.full_name}
          location={portfolio.location}
          linkedinUrl={portfolio.linkedin_url}
          githubUrl={portfolio.github_url}
          template={portfolio.template}
          content={portfolio.content}
          language={viewLang}
          pdfUrl={portfolio.pdf_url}
          experiences={portfolio.experiences}
          certifications={portfolio.certifications}
        />

        <p className="text-center text-xs text-text-muted">
          {t.createdBy}{" "}
          <Link href="/" className="font-semibold text-primary hover:underline">
            CareerOS AI
          </Link>
        </p>
      </div>
    </main>
  );
}
