import { apiRequest } from "@/lib/api-client";
import type { Locale } from "@/lib/i18n";
import {
  portfolioListSchema,
  portfolioResponseSchema,
  publicPortfolioSchema,
  type PortfolioItem,
  type PortfolioTemplate,
  type PublicPortfolio,
} from "./schemas";

export async function fetchUserPortfolios(): Promise<PortfolioItem[]> {
  const res = await apiRequest("/portfolio", {
    method: "GET",
    schema: portfolioListSchema,
  });
  return res.data;
}

export async function generatePortfolioRequest(input: {
  template: PortfolioTemplate;
  slug?: string;
  language?: Locale;
}): Promise<PortfolioItem> {
  const res = await apiRequest("/portfolio/generate", {
    method: "POST",
    body: {
      template: input.template,
      slug: input.slug && input.slug.trim() ? input.slug.trim() : undefined,
      language: input.language ?? "vi",
    },
    schema: portfolioResponseSchema,
  });
  return res.data;
}

export async function fetchPublicPortfolioBySlug(
  slug: string,
): Promise<PublicPortfolio | null> {
  const apiBase =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";
  try {
    const response = await fetch(`${apiBase}/portfolio/public/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      return null;
    }
    const payload = (await response.json()) as { data?: unknown };
    return publicPortfolioSchema.parse(payload.data);
  } catch {
    return null;
  }
}
