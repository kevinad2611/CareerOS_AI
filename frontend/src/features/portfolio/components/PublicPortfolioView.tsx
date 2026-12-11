import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { getPortfolioDict, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { PublicPortfolio } from "../schemas";
import { PortfolioRenderer } from "./PortfolioRenderer";

interface PublicPortfolioViewProps {
  portfolio: PublicPortfolio;
}

export function PublicPortfolioView({ portfolio }: PublicPortfolioViewProps) {
  const pageLang: Locale = portfolio.language ?? portfolio.content.language ?? "vi";
  const t = getPortfolioDict(pageLang).publicPage;
  const viSlug = portfolio.alternate_slugs.vi;
  const enSlug = portfolio.alternate_slugs.en;
  const hasBothVersions = Boolean(viSlug && enSlug && viSlug !== enSlug);

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="text-xs text-text-muted">{t.languageLabel}:</span>
          {hasBothVersions && viSlug && enSlug ? (
            <div className="inline-flex items-center rounded-lg border border-border bg-surface p-0.5 text-xs font-semibold shadow-xs">
              <Link
                href={`/p/${viSlug}`}
                className={cn(
                  "rounded-md px-3 py-1 transition-colors",
                  pageLang === "vi"
                    ? "bg-primary text-white"
                    : "text-text-secondary hover:text-foreground",
                )}
              >
                🇻🇳 Tiếng Việt
              </Link>
              <Link
                href={`/p/${enSlug}`}
                className={cn(
                  "rounded-md px-3 py-1 transition-colors",
                  pageLang === "en"
                    ? "bg-primary text-white"
                    : "text-text-secondary hover:text-foreground",
                )}
              >
                🇬🇧 English
              </Link>
            </div>
          ) : (
            <Badge variant="outline" className="font-medium">
              {pageLang === "vi" ? t.versionBadgeVi : t.versionBadgeEn}
            </Badge>
          )}
        </div>

        <PortfolioRenderer
          fullName={portfolio.full_name}
          location={portfolio.location}
          linkedinUrl={portfolio.linkedin_url}
          githubUrl={portfolio.github_url}
          avatarUrl={portfolio.avatar_url}
          industryGroupCode={portfolio.industry_group_code}
          industrySectorCode={portfolio.industry_sector_code}
          specializationCode={portfolio.specialization_code}
          template={portfolio.template}
          content={portfolio.content}
          language={pageLang}
          pdfUrl={portfolio.pdf_url}
          experiences={portfolio.experiences}
          educations={portfolio.educations}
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
