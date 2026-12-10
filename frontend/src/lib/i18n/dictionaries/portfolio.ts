import type { Locale } from "../types";

export const portfolioDict = {
  vi: {
    pageTitle: "AI Portfolio Generator",
    pageSubtitle:
      "Chọn 1 trong 4 mẫu giao diện và ngôn ngữ (Tiếng Việt / English) để xuất bản Website Portfolio công khai, file PDF A4 và mã QR.",
    configCardTitle: "Cấu hình Portfolio & 4 Templates",
    slugLabel: "Đường dẫn công khai (Public URL Slug)",
    slugPlaceholder: "nguyen-van-a",
    slugHelper: "Để trống nếu muốn hệ thống tự động tạo slug từ họ tên của bạn.",
    invalidSlug: "Slug chỉ gồm chữ thường, chữ số và dấu gạch ngang (vd: nguyen-van-a).",
    submitUpdate: "Cập nhật Portfolio bằng AI",
    submitCreate: "Tạo Portfolio Website + PDF + QR",
    stepperTitle: "AI đang biên tập Portfolio & xuất PDF/QR...",
    steps: [
      "Bước 1: Tổng hợp dữ liệu Hồ sơ & Kinh nghiệm",
      "Bước 2: AI biên tập nội dung chuẩn Template và ngôn ngữ đã chọn",
      "Bước 3: Xuất bản Public URL, PDF Portfolio A4 và mã QR",
    ],
    emptyTitle: "Chưa có Portfolio nào được xuất bản",
    emptyDesc:
      "Chọn 1 trong 4 mẫu giao diện và ngôn ngữ (VI/EN) ở bên trái để tạo ngay Website Portfolio công khai, file PDF A4 và mã QR.",
    emptyCta: "Cập nhật Hồ sơ trước khi tạo",
    copyUrl: "Copy URL",
    copiedToast: "Đã sao chép Public Portfolio URL!",
    openPublicPage: "Mở Public Page",
    downloadPdf: "Tải PDF",
    qrCode: "QR Code",
    desktopView: "Xem chế độ Desktop",
    mobileView: "Xem chế độ Mobile",
    publishedToast: (slug: string) => `Đã xuất bản Portfolio tại /p/${slug}!`,
    generateError: "Không thể khởi tạo Portfolio.",
    templates: {
      it_professional: {
        name: "IT Professional",
        badge: "IT Professional",
        summary: "Tập trung độ ổn định hạ tầng, SLA uptime & bảo mật hệ thống.",
      },
      data_analyst: {
        name: "Data Analyst",
        badge: "Data Analyst",
        summary: "Nhấn mạnh KPI kinh doanh, SQL/BI, dashboard & tác động số liệu.",
      },
      engineer: {
        name: "Engineer",
        badge: "Engineering Portfolio",
        summary: "Nổi bật kiến trúc hệ thống, dự án kỹ thuật & tech stack chuyên sâu.",
      },
      manager: {
        name: "Manager",
        badge: "IT Leadership",
        summary: "Phong cách lãnh đạo, quy mô đội ngũ, chiến lược & thành tựu kinh doanh.",
      },
    },
    renderer: {
      pdfPortfolio: "PDF Portfolio",
      about: "Giới thiệu",
      coreSkills: "Kỹ năng cốt lõi",
      projects: "Dự án & Thành tựu nổi bật",
      impact: "Tác động",
      experiences: "Kinh nghiệm làm việc",
      present: "Hiện tại",
      certifications: "Chứng chỉ chuyên môn",
    },
    qr: {
      title: "Mã QR Portfolio công khai",
      closeLabel: "Đóng",
      subtitle: "Quét mã để mở ngay hồ sơ Portfolio trên điện thoại hoặc in trực tiếp lên CV.",
      downloadPng: "Tải ảnh QR (PNG)",
      close: "Đóng",
    },
    publicPage: {
      notFoundTitle: "Portfolio không tồn tại | CareerOS AI",
      createdBy: "Được tạo bởi",
      languageLabel: "Ngôn ngữ hiển thị",
    },
  },
  en: {
    pageTitle: "AI Portfolio Generator",
    pageSubtitle:
      "Pick 1 of 4 industry templates and output language (Vietnamese / English) to publish your Public Portfolio Website, A4 PDF, and QR Code.",
    configCardTitle: "Portfolio Configuration & 4 Templates",
    slugLabel: "Public URL Slug",
    slugPlaceholder: "alex-nguyen",
    slugHelper: "Leave blank to automatically generate a clean slug from your full name.",
    invalidSlug: "Slug may only contain lowercase letters, numbers, and hyphens (e.g. alex-nguyen).",
    submitUpdate: "Regenerate Portfolio with AI",
    submitCreate: "Generate Portfolio Website + PDF + QR",
    stepperTitle: "AI is crafting your Portfolio & generating PDF/QR...",
    steps: [
      "Step 1: Aggregating Profile, Skills & Experience",
      "Step 2: AI drafting copy for your selected Template & Language",
      "Step 3: Publishing Public URL, A4 PDF Portfolio, and QR Code",
    ],
    emptyTitle: "No Portfolio published yet",
    emptyDesc:
      "Choose a template and output language (VI/EN) on the left to generate your Public Portfolio Website, A4 PDF, and QR Code.",
    emptyCta: "Update Profile First",
    copyUrl: "Copy URL",
    copiedToast: "Public Portfolio URL copied!",
    openPublicPage: "Open Public Page",
    downloadPdf: "Download PDF",
    qrCode: "QR Code",
    desktopView: "Desktop preview",
    mobileView: "Mobile preview",
    publishedToast: (slug: string) => `Portfolio published at /p/${slug}!`,
    generateError: "Unable to generate Portfolio.",
    templates: {
      it_professional: {
        name: "IT Professional",
        badge: "IT Professional",
        summary: "Highlights infrastructure reliability, SLA uptime & systems security.",
      },
      data_analyst: {
        name: "Data Analyst",
        badge: "Data Analyst",
        summary: "Emphasizes business KPIs, SQL/BI, dashboards & measurable insights.",
      },
      engineer: {
        name: "Engineer",
        badge: "Engineering Portfolio",
        summary: "Showcases system architecture, technical projects & engineering stack.",
      },
      manager: {
        name: "Manager",
        badge: "IT Leadership",
        summary: "Executive focus on leadership scope, team growth, strategy & delivery.",
      },
    },
    renderer: {
      pdfPortfolio: "PDF Portfolio",
      about: "About",
      coreSkills: "Core Skills",
      projects: "Featured Projects & Achievements",
      impact: "Impact",
      experiences: "Work Experience",
      present: "Present",
      certifications: "Certifications",
    },
    qr: {
      title: "Public Portfolio QR Code",
      closeLabel: "Close",
      subtitle: "Scan to open your live Portfolio on mobile or print directly onto your resume.",
      downloadPng: "Download QR (PNG)",
      close: "Close",
    },
    publicPage: {
      notFoundTitle: "Portfolio Not Found | CareerOS AI",
      createdBy: "Created with",
      languageLabel: "Display language",
    },
  },
} as const;

export function getPortfolioDict(locale: Locale) {
  return portfolioDict[locale];
}
