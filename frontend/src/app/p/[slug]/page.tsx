import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchPublicPortfolioBySlug } from "@/features/portfolio/api";
import { PortfolioRenderer } from "@/features/portfolio/components/PortfolioRenderer";

interface PublicPortfolioPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PublicPortfolioPageProps): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await fetchPublicPortfolioBySlug(slug);
  if (!portfolio) {
    return { title: "Portfolio không tồn tại | CareerOS AI" };
  }
  return {
    title: `${portfolio.full_name} — ${portfolio.content.hero_title} | CareerOS AI`,
    description: portfolio.content.hero_subtitle,
  };
}

export default async function PublicPortfolioPage({
  params,
}: PublicPortfolioPageProps) {
  const { slug } = await params;
  const portfolio = await fetchPublicPortfolioBySlug(slug);

  if (!portfolio) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <PortfolioRenderer
          fullName={portfolio.full_name}
          location={portfolio.location}
          linkedinUrl={portfolio.linkedin_url}
          githubUrl={portfolio.github_url}
          template={portfolio.template}
          content={portfolio.content}
          pdfUrl={portfolio.pdf_url}
          experiences={portfolio.experiences}
          certifications={portfolio.certifications}
        />

        <p className="text-center text-xs text-text-muted">
          Được tạo bởi{" "}
          <Link href="/" className="font-semibold text-primary hover:underline">
            CareerOS AI
          </Link>
        </p>
      </div>
    </main>
  );
}
