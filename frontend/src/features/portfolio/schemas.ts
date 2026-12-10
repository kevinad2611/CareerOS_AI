import { z } from "zod";
import {
  certificationItemSchema,
  educationItemSchema,
  experienceItemSchema,
} from "@/features/profile/schemas";

export const PORTFOLIO_TEMPLATES = [
  {
    id: "it_professional",
    name: "IT Professional",
    summary: "Tập trung độ ổn định hạ tầng, SLA uptime & bảo mật hệ thống.",
    accent: "bg-blue-600",
  },
  {
    id: "data_analyst",
    name: "Data Analyst",
    summary: "Nhấn mạnh KPI kinh doanh, SQL/BI, dashboard & tác động số liệu.",
    accent: "bg-emerald-600",
  },
  {
    id: "engineer",
    name: "Engineer",
    summary: "Nổi bật kiến trúc hệ thống, dự án kỹ thuật & tech stack chuyên sâu.",
    accent: "bg-indigo-600",
  },
  {
    id: "manager",
    name: "Manager",
    summary: "Phong cách lãnh đạo, quy mô đội ngũ, chiến lược & thành tựu kinh doanh.",
    accent: "bg-slate-900",
  },
] as const;

export const portfolioTemplateSchema = z.enum([
  "it_professional",
  "data_analyst",
  "engineer",
  "manager",
]);

export const portfolioContentSchema = z.object({
  hero_title: z.string(),
  hero_subtitle: z.string(),
  about: z.string(),
  core_skills: z.array(z.string()),
  highlights: z.array(
    z.object({
      metric: z.string(),
      label: z.string(),
    }),
  ),
  projects: z.array(
    z.object({
      name: z.string(),
      role: z.string(),
      summary: z.string(),
      impact: z.string(),
      technologies: z.array(z.string()),
    }),
  ),
  call_to_action: z.string(),
  language: z.enum(["vi", "en"]).optional().default("vi"),
});

export const portfolioResponseSchema = z.object({
  portfolio_id: z.string(),
  template: portfolioTemplateSchema,
  slug: z.string(),
  portfolio_url: z.string(),
  pdf_url: z.string().nullable().optional(),
  qr_url: z.string().nullable().optional(),
  content: portfolioContentSchema,
  is_published: z.boolean(),
  model_used: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const portfolioListSchema = z.array(portfolioResponseSchema);

export const publicPortfolioSchema = z.object({
  full_name: z.string(),
  title: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  linkedin_url: z.string().nullable().optional(),
  github_url: z.string().nullable().optional(),
  template: portfolioTemplateSchema,
  slug: z.string(),
  portfolio_url: z.string(),
  pdf_url: z.string().nullable().optional(),
  qr_url: z.string().nullable().optional(),
  content: portfolioContentSchema,
  experiences: z.array(experienceItemSchema),
  educations: z.array(educationItemSchema),
  certifications: z.array(certificationItemSchema),
});

export const generatePortfolioInputSchema = z.object({
  template: portfolioTemplateSchema,
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (v) => v === "" || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v),
      "Slug chỉ gồm chữ thường, chữ số và dấu gạch ngang (vd: nguyen-van-a).",
    )
    .optional(),
});

export type PortfolioTemplate = z.infer<typeof portfolioTemplateSchema>;
export type PortfolioContent = z.infer<typeof portfolioContentSchema>;
export type PortfolioItem = z.infer<typeof portfolioResponseSchema>;
export type PublicPortfolio = z.infer<typeof publicPortfolioSchema>;
