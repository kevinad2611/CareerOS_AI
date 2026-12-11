import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchPublicPortfolioBySlug } from "@/features/portfolio/api";
import { PublicPortfolioView } from "@/features/portfolio/components/PublicPortfolioView";

interface PublicPortfolioPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ src?: string }>;
}

export async function generateMetadata({
  params,
}: PublicPortfolioPageProps): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await fetchPublicPortfolioBySlug(slug, "meta");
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
  const resolvedSearch = await searchParams;
  const source = resolvedSearch.src === "qr" ? "qr" : "direct";
  const portfolio = await fetchPublicPortfolioBySlug(slug, source);

  if (!portfolio) {
    notFound();
  }

  return <PublicPortfolioView portfolio={portfolio} />;
}
