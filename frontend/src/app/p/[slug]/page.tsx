import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchPublicPortfolioBySlug } from "@/features/portfolio/api";
import { PublicPortfolioView } from "@/features/portfolio/components/PublicPortfolioView";
import { normalizeLocale } from "@/lib/i18n";

interface PublicPortfolioPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}

export async function generateMetadata({
  params,
}: PublicPortfolioPageProps): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await fetchPublicPortfolioBySlug(slug);
  if (!portfolio) {
    return { title: "Portfolio Not Found | CareerOS AI" };
  }
  return {
    title: `${portfolio.full_name} — ${portfolio.content.hero_title} | CareerOS AI`,
    description: portfolio.content.hero_subtitle,
  };
}

export default async function PublicPortfolioPage({
  params,
  searchParams,
}: PublicPortfolioPageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const portfolio = await fetchPublicPortfolioBySlug(slug);

  if (!portfolio) {
    notFound();
  }

  const initialLanguage = query.lang
    ? normalizeLocale(query.lang)
    : (portfolio.content.language ?? "vi");

  return (
    <PublicPortfolioView
      portfolio={portfolio}
      initialLanguage={initialLanguage}
    />
  );
}
