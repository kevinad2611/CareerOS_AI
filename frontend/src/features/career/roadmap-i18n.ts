import type { Locale } from "@/lib/i18n";
import type { RoadmapMilestone } from "./schemas";

const EXACT_TITLE_VI: Record<string, string> = {
  "it financial modeling and budgeting": "Lập mô hình tài chính & Dự toán ngân sách CNTT",
  "it budgeting and financial planning": "Dự toán ngân sách & Hoạch định tài chính CNTT",
  "it service management framework design": "Thiết kế khung Quản trị dịch vụ CNTT (ITSM)",
  "it service management frameworks": "Khung Quản trị dịch vụ CNTT (ITSM / ITIL)",
  "vendor contract and sla evaluation": "Đánh giá hợp đồng nhà cung cấp & Cam kết SLA",
  "strategic vendor management": "Quản trị nhà cung cấp chiến lược",
  "it governance and compliance blueprint": "Bản thiết kế Quản trị CNTT & Tuân thủ",
  "enterprise risk & compliance": "Quản trị rủi ro & Tuân thủ doanh nghiệp",
  "cybersecurity governance for managers": "Quản trị an ninh mạng cho cấp Quản lý",
  "data-driven it operations": "Vận hành CNTT dựa trên dữ liệu",
  "it team leadership and people management": "Lãnh đạo đội ngũ & Quản trị nhân sự CNTT",
  "it strategy and business alignment": "Chiến lược CNTT & Gắn kết mục tiêu kinh doanh",
  "disaster recovery and business continuity planning":
    "Lập kế hoạch Khôi phục thảm họa (DR) & Duy trì hoạt động (BCP)",
  "cloud governance and cost optimization": "Quản trị Đám mây & Tối ưu chi phí (FinOps)",
  "digital transformation roadmap leadership": "Dẫn dắt lộ trình Chuyển đổi số",
  "stakeholder communication and executive reporting":
    "Giao tiếp các bên liên quan & Báo cáo cấp điều hành",
};

const EXACT_DELIVERABLE_VI: Record<string, string> = {
  "drafted 3-year it operational budget model in excel":
    "Bản nháp mô hình dự toán ngân sách vận hành CNTT 3 năm trên Excel",
  "sample annual it budget spreadsheet with cost projections":
    "Bảng tính dự toán ngân sách CNTT thường niên kèm dự báo chi phí",
  "published itsm process workflow documentation and runbooks":
    "Tài liệu quy trình vận hành ITSM & Sổ tay xử lý sự cố (Runbooks)",
  "drafted itsm incident management sop document":
    "Tài liệu quy trình chuẩn (SOP) Quản lý sự cố ITSM",
  "vendor performance scorecard and contract renegotiation checklist":
    "Bảng chấm điểm hiệu suất nhà cung cấp & Danh mục đàm phán lại hợp đồng",
  "vendor performance scorecard and contract renegotiation playbook":
    "Bảng chấm điểm nhà cung cấp & Sổ tay đàm phán lại hợp đồng",
  "vendor performance scorecard and sla tracking template":
    "Bảng chấm điểm hiệu suất nhà cung cấp & Mẫu theo dõi SLA",
  "comprehensive it governance and compliance policy framework":
    "Bộ khung Chính sách Quản trị CNTT & Tuân thủ toàn diện",
  "it compliance checklist and risk assessment matrix":
    "Danh mục kiểm tra tuân thủ CNTT & Ma trận đánh giá rủi ro",
  "executive cybersecurity risk summary report":
    "Báo cáo tổng hợp rủi ro an ninh mạng dành cho Ban Giám đốc",
  "interactive power bi it operations dashboard (.pbix file)":
    "Bảng điều khiển Power BI tương tác theo dõi vận hành CNTT (.pbix)",
};

const PHRASE_REPLACEMENTS_VI: Array<[RegExp, string]> = [
  [/\bDrafted\b/gi, "Bản nháp"],
  [/\bPublished\b/gi, "Tài liệu ban hành"],
  [/\bComprehensive\b/gi, "Toàn diện"],
  [/\bInteractive\b/gi, "Tương tác"],
  [/\b3-year IT operational budget model in Excel\b/gi, "mô hình ngân sách vận hành CNTT 3 năm trên Excel"],
  [/\bIT operational budget model\b/gi, "mô hình ngân sách vận hành CNTT"],
  [/\bIT Financial Modeling and Budgeting\b/gi, "Lập mô hình tài chính & Ngân sách CNTT"],
  [/\bIT Service Management Framework Design\b/gi, "Thiết kế khung Quản trị dịch vụ CNTT (ITSM)"],
  [/\bITSM process workflow documentation and runbooks\b/gi, "quy trình vận hành ITSM và sổ tay xử lý sự cố (Runbooks)"],
  [/\bVendor Contract and SLA Evaluation\b/gi, "Đánh giá hợp đồng nhà cung cấp & SLA"],
  [/\bVendor performance scorecard\b/gi, "Bảng chấm điểm hiệu suất nhà cung cấp"],
  [/\bcontract renegotiation\b/gi, "đàm phán lại hợp đồng"],
  [/\bIT Governance and Compliance Blueprint\b/gi, "Bản thiết kế Quản trị CNTT & Tuân thủ"],
  [/\bIT Governance and Compliance Policy\b/gi, "Chính sách Quản trị CNTT & Tuân thủ"],
  [/\bCybersecurity Governance\b/gi, "Quản trị An ninh mạng"],
  [/\bData-Driven IT Operations\b/gi, "Vận hành CNTT dựa trên dữ liệu"],
  [/\bRisk Assessment Matrix\b/gi, "Ma trận đánh giá rủi ro"],
  [/\bIncident Management SOP\b/gi, "Quy trình chuẩn (SOP) Quản lý sự cố"],
  [/\bSLA tracking template\b/gi, "Mẫu theo dõi SLA"],
  [/\bPolicy Framework\b/gi, "Khung chính sách"],
  [/\bExecutive Report\b/gi, "Báo cáo cấp điều hành"],
  [/\bExecutive Summary\b/gi, "Tóm tắt điều hành"],
  [/\bPlaybook\b/gi, "Sổ tay hướng dẫn"],
  [/\bChecklist\b/gi, "Danh mục kiểm tra"],
  [/\bBlueprint\b/gi, "Bản thiết kế"],
  [/\bFramework\b/gi, "Khung quy chuẩn"],
  [/\bScorecard\b/gi, "Bảng chấm điểm"],
  [/\bDashboard\b/gi, "Bảng điều khiển"],
  [/\bRunbooks\b/gi, "Sổ tay vận hành"],
  [/\bTemplate\b/gi, "Biểu mẫu"],
  [/\bRoadmap\b/gi, "Lộ trình"],
  [/\band\b/gi, "và"],
  [/\bfor\b/gi, "cho"],
  [/\bwith\b/gi, "kèm"],
];

function hasVietnameseDiacritics(text: string): boolean {
  return /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(
    text,
  );
}

function translateToVietnamese(raw: string, exactMap: Record<string, string>): string {
  const trimmed = raw.trim();
  if (!trimmed || hasVietnameseDiacritics(trimmed)) {
    return trimmed;
  }
  const exact = exactMap[trimmed.toLowerCase()];
  if (exact) {
    return exact;
  }
  // Check prefix match for truncated or slightly extended deliverable descriptions
  const lower = trimmed.toLowerCase();
  for (const [engKey, viVal] of Object.entries(exactMap)) {
    if (lower.startsWith(engKey.slice(0, 32))) {
      return viVal;
    }
  }
  let localized = trimmed;
  for (const [pattern, replacement] of PHRASE_REPLACEMENTS_VI) {
    localized = localized.replace(pattern, replacement);
  }
  return localized;
}

export function localizeRoadmapMilestone(
  step: RoadmapMilestone,
  locale: Locale,
): { title: string; deliverable: string; action: string } {
  if (locale === "en") {
    return {
      title: step.title,
      deliverable: step.deliverable,
      action: step.action,
    };
  }
  return {
    title: translateToVietnamese(step.title, EXACT_TITLE_VI),
    deliverable: translateToVietnamese(step.deliverable, EXACT_DELIVERABLE_VI),
    action: step.action,
  };
}
