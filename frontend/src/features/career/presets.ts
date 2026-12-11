import type { Locale } from "@/lib/i18n";

export interface CareerRolePreset {
  id: string;
  groupCode: string;
  sectorCode: string;
  specCode: string;
  current_vi: string;
  target_vi: string;
  current_en: string;
  target_en: string;
}

export const CAREER_ROLE_PRESETS: readonly CareerRolePreset[] = [
  // Group 1: Technology & Data
  {
    id: "tech-cloud-sec",
    groupCode: "tech-data",
    sectorCode: "cybersecurity-fintech",
    specCode: "information-security",
    current_vi: "IT Support",
    target_vi: "Cloud Security Engineer",
    current_en: "IT Support",
    target_en: "Cloud Security Engineer",
  },
  {
    id: "tech-data-ai",
    groupCode: "tech-data",
    sectorCode: "ai-data-science",
    specCode: "big-data-analytics",
    current_vi: "Data Analyst",
    target_vi: "Senior Analytics / AI Engineer",
    current_en: "Data Analyst",
    target_en: "Senior Analytics / AI Engineer",
  },
  {
    id: "tech-it-manager",
    groupCode: "tech-data",
    sectorCode: "it-software",
    specCode: "systems-administration",
    current_vi: "IT/OT Specialist",
    target_vi: "IT Manager",
    current_en: "IT/OT Specialist",
    target_en: "IT Manager",
  },
  // Group 2: Business, Marketing & Supply Chain
  {
    id: "biz-digital-mkt",
    groupCode: "business-marketing-supply-chain",
    sectorCode: "marketing-digital-media",
    specCode: "digital-marketing",
    current_vi: "Chuyên viên SEO / Content",
    target_vi: "Digital Marketing Manager",
    current_en: "SEO / Content Specialist",
    target_en: "Digital Marketing Manager",
  },
  {
    id: "biz-supply-chain",
    groupCode: "business-marketing-supply-chain",
    sectorCode: "logistics-supply-chain",
    specCode: "supply-chain-optimization",
    current_vi: "Điều phối Logistics",
    target_vi: "Supply Chain Manager",
    current_en: "Logistics Coordinator",
    target_en: "Supply Chain Manager",
  },
  {
    id: "biz-finance-hr",
    groupCode: "business-marketing-supply-chain",
    sectorCode: "finance-banking-accounting-hr",
    specCode: "financial-management",
    current_vi: "Kế toán tổng hợp",
    target_vi: "Finance / FP&A Manager",
    current_en: "General Accountant",
    target_en: "Finance / FP&A Manager",
  },
  // Group 3: Engineering, Manufacturing & Construction
  {
    id: "eng-ot-automation",
    groupCode: "engineering-manufacturing-construction",
    sectorCode: "mechanical-automotive-automation",
    specCode: "industrial-production-systems",
    current_vi: "Kỹ sư Tự động hóa / OT",
    target_vi: "OT/ICS Security Architect",
    current_en: "OT / Automation Engineer",
    target_en: "OT/ICS Security Architect",
  },
  {
    id: "eng-construction-pm",
    groupCode: "engineering-manufacturing-construction",
    sectorCode: "architecture-construction-environment",
    specCode: "construction-project-management",
    current_vi: "Kỹ sư hiện trường",
    target_vi: "Quản lý dự án Xây dựng (PM)",
    current_en: "Site Engineer",
    target_en: "Construction Project Manager",
  },
  {
    id: "eng-agritech",
    groupCode: "engineering-manufacturing-construction",
    sectorCode: "agriculture-forestry-fisheries-biotech",
    specCode: "biotechnology",
    current_vi: "Kỹ sư Công nghệ thực phẩm",
    target_vi: "Chuyên gia R&D Công nghệ sinh học",
    current_en: "Food Processing Engineer",
    target_en: "Biotechnology R&D Lead",
  },
  // Group 4: Healthcare, Education & Services
  {
    id: "srv-medtech",
    groupCode: "health-education-services",
    sectorCode: "healthcare-pharmacy-wellness",
    specCode: "medical-technology",
    current_vi: "Dược sĩ / Điều dưỡng",
    target_vi: "Chuyên viên Công nghệ Y tế (MedTech)",
    current_en: "Pharmacist / Clinical Nurse",
    target_en: "MedTech Operations Specialist",
  },
  {
    id: "srv-edtech",
    groupCode: "health-education-services",
    sectorCode: "education-training-languages",
    specCode: "skills-training",
    current_vi: "Giảng viên / Giáo viên",
    target_vi: "Learning & Development Manager",
    current_en: "Instructor / Educator",
    target_en: "Learning & Development Manager",
  },
  {
    id: "srv-legal-hosp",
    groupCode: "health-education-services",
    sectorCode: "law-admin-psychology-social",
    specCode: "legal-compliance",
    current_vi: "Chuyên viên Pháp lý",
    target_vi: "Legal & Compliance Manager",
    current_en: "Legal Officer",
    target_en: "Legal & Compliance Manager",
  },
];

export function getPresetsForGroup(
  groupCode: string | null | undefined,
): readonly CareerRolePreset[] {
  if (groupCode) {
    const filtered = CAREER_ROLE_PRESETS.filter((p) => p.groupCode === groupCode);
    if (filtered.length > 0) return filtered;
  }
  // When no group is selected yet, show 1 flagship preset per Industry Group (all 4 pillars)
  return [
    CAREER_ROLE_PRESETS[0]!,
    CAREER_ROLE_PRESETS[3]!,
    CAREER_ROLE_PRESETS[6]!,
    CAREER_ROLE_PRESETS[9]!,
  ];
}

export function getPresetRoles(preset: CareerRolePreset, locale: Locale) {
  return locale === "en"
    ? { current: preset.current_en, target: preset.target_en }
    : { current: preset.current_vi, target: preset.target_vi };
}
