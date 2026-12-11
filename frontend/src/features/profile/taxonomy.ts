import type { Locale } from "@/lib/i18n";
import type { UserClass } from "@/types/api";

export interface TaxonomySpecialization {
  code: string;
  name_vi: string;
  name_en: string;
}

export interface TaxonomySector {
  code: string;
  name_vi: string;
  name_en: string;
  specializations: readonly TaxonomySpecialization[];
}

export interface TaxonomyGroup {
  code: string;
  name_vi: string;
  name_en: string;
  sectors: readonly TaxonomySector[];
}

export const CAREER_TAXONOMY_TREE: readonly TaxonomyGroup[] = [
  {
    code: "tech-data",
    name_vi: "Công nghệ & Dữ liệu",
    name_en: "Technology & Data",
    sectors: [
      {
        code: "it-software",
        name_vi: "Công nghệ thông tin (IT) & Phần mềm",
        name_en: "Information Technology (IT) & Software",
        specializations: [
          { code: "software-development", name_vi: "Phát triển phần mềm", name_en: "Software Development" },
          { code: "systems-administration", name_vi: "Quản trị hệ thống", name_en: "Systems Administration" },
          { code: "network-infrastructure", name_vi: "Hạ tầng mạng", name_en: "Network Infrastructure" },
          { code: "technical-operations", name_vi: "Vận hành kỹ thuật", name_en: "Technical Operations" },
        ],
      },
      {
        code: "ai-data-science",
        name_vi: "Trí tuệ nhân tạo (AI) & Khoa học dữ liệu",
        name_en: "Artificial Intelligence (AI) & Data Science",
        specializations: [
          { code: "ai-model-engineering", name_vi: "Xây dựng mô hình AI", name_en: "AI Model Engineering" },
          { code: "big-data-analytics", name_vi: "Phân tích dữ liệu lớn (Data Analytics)", name_en: "Big Data Analytics" },
          { code: "process-automation", name_vi: "Tự động hóa quy trình", name_en: "Process Automation" },
        ],
      },
      {
        code: "cybersecurity-fintech",
        name_vi: "An ninh mạng & Công nghệ tài chính (Fintech)",
        name_en: "Cybersecurity & Financial Technology (Fintech)",
        specializations: [
          { code: "information-security", name_vi: "Bảo mật thông tin", name_en: "Information Security" },
          { code: "digital-payments", name_vi: "Thanh toán số", name_en: "Digital Payments" },
          { code: "digital-banking", name_vi: "Ngân hàng số", name_en: "Digital Banking" },
        ],
      },
    ],
  },
  {
    code: "business-marketing-supply-chain",
    name_vi: "Kinh doanh, Marketing & Chuỗi cung ứng",
    name_en: "Business, Marketing & Supply Chain",
    sectors: [
      {
        code: "sales-ecommerce",
        name_vi: "Kinh doanh, Bán hàng & Thương mại điện tử",
        name_en: "Sales, Business & E-commerce",
        specializations: [
          { code: "sales-consulting", name_vi: "Tư vấn bán hàng", name_en: "Sales Consulting" },
          { code: "business-development", name_vi: "Phát triển thị trường", name_en: "Business Development" },
          { code: "affiliate-marketing", name_vi: "Affiliate Marketing", name_en: "Affiliate Marketing" },
          { code: "omnichannel-sales", name_vi: "Bán hàng đa kênh", name_en: "Omnichannel Sales" },
        ],
      },
      {
        code: "marketing-digital-media",
        name_vi: "Marketing & Truyền thông số",
        name_en: "Marketing & Digital Media",
        specializations: [
          { code: "digital-marketing", name_vi: "Digital Marketing", name_en: "Digital Marketing" },
          { code: "seo", name_vi: "SEO", name_en: "Search Engine Optimization (SEO)" },
          { code: "content-creation", name_vi: "Sáng tạo nội dung", name_en: "Content Creation" },
          { code: "advertising", name_vi: "Quảng cáo", name_en: "Advertising" },
          { code: "public-relations", name_vi: "PR", name_en: "Public Relations (PR)" },
          { code: "event-management", name_vi: "Tổ chức sự kiện", name_en: "Event Management" },
        ],
      },
      {
        code: "logistics-supply-chain",
        name_vi: "Logistics & Quản lý chuỗi cung ứng",
        name_en: "Logistics & Supply Chain Management",
        specializations: [
          { code: "transportation-coordination", name_vi: "Điều phối vận tải", name_en: "Transportation Coordination" },
          { code: "warehouse-management", name_vi: "Quản lý kho bãi", name_en: "Warehouse Management" },
          { code: "import-export", name_vi: "Xuất nhập khẩu", name_en: "Import & Export" },
          { code: "supply-chain-optimization", name_vi: "Tối ưu chuỗi cung ứng", name_en: "Supply Chain Optimization" },
        ],
      },
      {
        code: "finance-banking-accounting-hr",
        name_vi: "Tài chính, Ngân hàng, Kế toán & Nhân sự",
        name_en: "Finance, Banking, Accounting & Human Resources",
        specializations: [
          { code: "financial-management", name_vi: "Quản trị tài chính", name_en: "Financial Management" },
          { code: "investment", name_vi: "Đầu tư", name_en: "Investment" },
          { code: "auditing", name_vi: "Kiểm toán", name_en: "Auditing" },
          { code: "insurance", name_vi: "Bảo hiểm", name_en: "Insurance" },
          { code: "human-resources-management", name_vi: "Quản trị nguồn nhân lực", name_en: "Human Resources Management" },
        ],
      },
    ],
  },
  {
    code: "engineering-manufacturing-construction",
    name_vi: "Kỹ thuật, Sản xuất & Xây dựng",
    name_en: "Engineering, Manufacturing & Construction",
    sectors: [
      {
        code: "mechanical-automotive-automation",
        name_vi: "Cơ khí, Ô tô & Tự động hóa",
        name_en: "Mechanical, Automotive & Automation",
        specializations: [
          { code: "automotive-engineering", name_vi: "Kỹ thuật ô tô", name_en: "Automotive Engineering" },
          { code: "mechanical-manufacturing", name_vi: "Chế tạo máy", name_en: "Mechanical Manufacturing" },
          { code: "production-line-operations", name_vi: "Vận hành dây chuyền", name_en: "Production Line Operations" },
          { code: "industrial-production-systems", name_vi: "Hệ thống sản xuất công nghiệp", name_en: "Industrial Production Systems (OT/SCADA)" },
        ],
      },
      {
        code: "architecture-construction-environment",
        name_vi: "Kiến trúc, Xây dựng & Môi trường",
        name_en: "Architecture, Construction & Environment",
        specializations: [
          { code: "architectural-design", name_vi: "Thiết kế kiến trúc", name_en: "Architectural Design" },
          { code: "civil-construction", name_vi: "Thi công xây dựng", name_en: "Civil Construction" },
          { code: "construction-project-management", name_vi: "Quản lý dự án", name_en: "Construction Project Management" },
          { code: "environmental-engineering", name_vi: "Kỹ thuật môi trường", name_en: "Environmental Engineering" },
        ],
      },
      {
        code: "agriculture-forestry-fisheries-biotech",
        name_vi: "Nông, Lâm, Thủy sản & Công nghệ sinh học",
        name_en: "Agriculture, Forestry, Fisheries & Biotechnology",
        specializations: [
          { code: "modern-agriculture", name_vi: "Sản xuất nông nghiệp hiện đại", name_en: "Modern Agricultural Production" },
          { code: "food-processing", name_vi: "Chế biến thực phẩm", name_en: "Food Processing" },
          { code: "biotechnology", name_vi: "Công nghệ sinh học", name_en: "Biotechnology" },
        ],
      },
    ],
  },
  {
    code: "health-education-services",
    name_vi: "Sức khỏe, Giáo dục & Dịch vụ",
    name_en: "Healthcare, Education & Services",
    sectors: [
      {
        code: "healthcare-pharmacy-wellness",
        name_vi: "Y tế, Dược & Chăm sóc sức khỏe",
        name_en: "Healthcare, Pharmacy & Wellness",
        specializations: [
          { code: "physician", name_vi: "Bác sĩ", name_en: "Physician" },
          { code: "pharmacist", name_vi: "Dược sĩ", name_en: "Pharmacist" },
          { code: "nursing", name_vi: "Điều dưỡng", name_en: "Nursing" },
          { code: "clinical-laboratory", name_vi: "Xét nghiệm", name_en: "Clinical Laboratory" },
          { code: "medical-technology", name_vi: "Công nghệ y tế", name_en: "Medical Technology (MedTech)" },
          { code: "beauty-aesthetics", name_vi: "Làm đẹp – Thẩm mỹ", name_en: "Beauty & Aesthetics" },
        ],
      },
      {
        code: "education-training-languages",
        name_vi: "Sư phạm, Giáo dục & Ngôn ngữ",
        name_en: "Education, Training & Languages",
        specializations: [
          { code: "school-teaching", name_vi: "Giảng dạy các cấp", name_en: "K-12 & Higher Education Teaching" },
          { code: "skills-training", name_vi: "Đào tạo kỹ năng", name_en: "Skills Training & Coaching" },
          { code: "translation-interpretation", name_vi: "Biên phiên dịch", name_en: "Translation & Interpretation" },
          { code: "foreign-languages", name_vi: "Ngoại ngữ", name_en: "Foreign Languages" },
        ],
      },
      {
        code: "hospitality-tourism-culinary",
        name_vi: "Du lịch, Nhà hàng, Khách sạn & Ẩm thực",
        name_en: "Hospitality, Tourism & Culinary",
        specializations: [
          { code: "travel-management", name_vi: "Quản trị lữ hành", name_en: "Travel Management" },
          { code: "hotel-lodging", name_vi: "Lưu trú", name_en: "Hotel & Lodging Management" },
          { code: "food-beverage-service", name_vi: "Dịch vụ ăn uống", name_en: "Food & Beverage Service" },
          { code: "hospitality-events", name_vi: "Sự kiện (Du lịch & Khách sạn)", name_en: "Hospitality Events" },
        ],
      },
      {
        code: "law-admin-psychology-social",
        name_vi: "Luật, Hành chính, Tâm lý & Khoa học xã hội",
        name_en: "Law, Administration, Psychology & Social Sciences",
        specializations: [
          { code: "legal-compliance", name_vi: "Pháp lý", name_en: "Legal & Compliance" },
          { code: "office-administration", name_vi: "Hành chính văn phòng", name_en: "Office Administration" },
          { code: "psychology", name_vi: "Tâm lý học", name_en: "Psychology" },
          { code: "journalism", name_vi: "Báo chí", name_en: "Journalism & Media" },
          { code: "social-work", name_vi: "Công tác xã hội", name_en: "Social Work" },
        ],
      },
    ],
  },
];

export function getTaxonomyLabel(
  item: { name_vi: string; name_en: string },
  locale: Locale,
): string {
  return locale === "en" ? item.name_en : item.name_vi;
}

export function getTaxonomyBreadcrumb(
  groupCode: string | null | undefined,
  sectorCode: string | null | undefined,
  specCode: string | null | undefined,
  locale: Locale,
): string | null {
  const group = CAREER_TAXONOMY_TREE.find((g) => g.code === groupCode);
  if (!group) return null;
  const parts = [getTaxonomyLabel(group, locale)];
  const sector = group.sectors.find((s) => s.code === sectorCode);
  if (sector) {
    parts.push(getTaxonomyLabel(sector, locale));
    const spec = sector.specializations.find((sp) => sp.code === specCode);
    if (spec) {
      parts.push(getTaxonomyLabel(spec, locale));
    }
  }
  return parts.join(" / ");
}

export function deriveLegacyUserClass(
  groupCode: string | null | undefined,
  sectorCode?: string | null,
  specCode?: string | null,
): UserClass {
  if (sectorCode === "ai-data-science" || specCode === "data-analytics" || specCode === "ai-modeling") {
    return "data_analyst";
  }
  if (
    specCode === "systems-administration" ||
    specCode === "network-infrastructure" ||
    specCode === "technical-operations"
  ) {
    return "it_support";
  }
  if (sectorCode === "mechanical-automotive-automation") {
    return "ot_engineer";
  }
  if (
    groupCode === "business-marketing-supply-chain" ||
    groupCode === "healthcare-education-services"
  ) {
    return "it_manager";
  }
  return "engineer";
}
