import type { Locale } from "../types";

export const portfolioDict = {
  vi: {
    pageTitle: "Trình tạo Portfolio AI",
    pageSubtitle:
      "Quản lý độc lập 2 phiên bản Portfolio Tiếng Việt (VI) và Tiếng Anh (EN) — mỗi phiên bản có đường dẫn công khai, PDF A4 và mã QR riêng, chuẩn 100% đơn ngữ.",
    versionTabs: {
      viTitle: "Portfolio Tiếng Việt (VI)",
      viSubtitle: "100% tiếng Việt cho nhà tuyển dụng trong nước",
      enTitle: "Portfolio Tiếng Anh (EN)",
      enSubtitle: "100% tiếng Anh cho doanh nghiệp FDI / toàn cầu",
      published: "Đã xuất bản",
      notCreated: "Chưa tạo",
      activeNoticeVi: "Đang cấu hình phiên bản Tiếng Việt (VI) — tách biệt hoàn toàn với bản Tiếng Anh.",
      activeNoticeEn: "Đang cấu hình phiên bản Tiếng Anh (EN) — tách biệt hoàn toàn với bản Tiếng Việt.",
    },
    configCardTitle: "Cấu hình Mẫu giao diện & Đường dẫn",
    slugLabel: "Đường dẫn công khai (Slug)",
    slugPlaceholderVi: "nguyen-van-a-vi",
    slugPlaceholderEn: "nguyen-van-a-en",
    slugHelper:
      "Để trống để hệ thống tự tạo slug tách biệt theo ngôn ngữ (-vi / -en), không bao giờ ghi đè phiên bản kia.",
    invalidSlug: "Slug chỉ gồm chữ thường, chữ số và dấu gạch ngang (vd: nguyen-van-a-vi).",
    submitUpdateVi: "Cập nhật Portfolio Tiếng Việt bằng AI",
    submitCreateVi: "Tạo Portfolio Tiếng Việt (Website + PDF + QR)",
    submitUpdateEn: "Cập nhật Portfolio Tiếng Anh bằng AI",
    submitCreateEn: "Tạo Portfolio Tiếng Anh (Website + PDF + QR)",
    stepperTitle: "AI đang dịch chuẩn 100% ngôn ngữ & xuất PDF/QR...",
    steps: [
      "Bước 1: Tổng hợp Hồ sơ, Kinh nghiệm, Học vấn & Chứng chỉ",
      "Bước 2: AI biên tập & dịch đồng bộ 100% theo ngôn ngữ đã chọn",
      "Bước 3: Xuất bản Public URL, PDF Portfolio A4 và mã QR riêng",
    ],
    emptyTitleVi: "Chưa tạo Portfolio phiên bản Tiếng Việt",
    emptyDescVi:
      "Chọn mẫu giao diện ở bên trái và nhấn nút tạo để xuất bản Website Portfolio 100% Tiếng Việt kèm PDF A4 và mã QR riêng.",
    emptyTitleEn: "Chưa tạo Portfolio phiên bản Tiếng Anh",
    emptyDescEn:
      "Chọn mẫu giao diện ở bên trái và nhấn nút tạo để AI dịch toàn bộ Hồ sơ, Kinh nghiệm, Học vấn & Chứng chỉ sang 100% Tiếng Anh kèm PDF A4 và mã QR riêng.",
    emptyCta: "Cập nhật Hồ sơ trước khi tạo",
    legacySyncNotice:
      "Bản Portfolio này được tạo trước khi nâng cấp dịch đồng bộ Kinh nghiệm/Học vấn/Chứng chỉ. Nhấn nút cập nhật bằng AI ở bên trái để đồng bộ 100% ngôn ngữ.",
    copyUrl: "Sao chép link",
    copiedToast: "Đã sao chép đường dẫn Portfolio công khai!",
    openPublicPage: "Mở trang công khai",
    downloadPdf: "Tải PDF",
    qrCode: "Mã QR",
    desktopView: "Xem màn hình máy tính",
    mobileView: "Xem màn hình di động",
    publishedToast: (slug: string) => `Đã xuất bản Portfolio tại /p/${slug}!`,
    generateError: "Không thể khởi tạo Portfolio.",
    templates: {
      it_professional: {
        name: "Chuyên gia CNTT",
        badge: "Chuyên gia CNTT",
        summary: "Tập trung độ ổn định hạ tầng, SLA vận hành & bảo mật hệ thống.",
      },
      data_analyst: {
        name: "Phân tích Dữ liệu",
        badge: "Chuyên viên Phân tích Dữ liệu",
        summary: "Nhấn mạnh KPI kinh doanh, SQL/BI, bảng điều khiển & tác động số liệu.",
      },
      engineer: {
        name: "Kỹ sư Chuyên môn",
        badge: "Kỹ sư Chuyên môn",
        summary: "Nổi bật kiến trúc hệ thống, dự án kỹ thuật & công nghệ chuyên sâu.",
      },
      manager: {
        name: "Quản lý & Lãnh đạo",
        badge: "Quản lý & Lãnh đạo",
        summary: "Phong cách lãnh đạo, quy mô đội ngũ, chiến lược & thành tựu kinh doanh.",
      },
    },
    renderer: {
      pdfPortfolio: "Tải PDF Hồ sơ",
      about: "Giới thiệu",
      coreSkills: "Kỹ năng cốt lõi",
      projects: "Dự án & Thành tựu nổi bật",
      impact: "Tác động",
      experiences: "Kinh nghiệm làm việc",
      educations: "Học vấn",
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
      languageLabel: "Phiên bản ngôn ngữ",
      versionBadgeVi: "Phiên bản Tiếng Việt (VI)",
      versionBadgeEn: "English Version (EN)",
    },
  },
  en: {
    pageTitle: "AI Portfolio Generator",
    pageSubtitle:
      "Maintain two completely separate Vietnamese (VI) and English (EN) Portfolios — each with its own Public URL, 100%-localized A4 PDF, and QR Code.",
    versionTabs: {
      viTitle: "Vietnamese Portfolio (VI)",
      viSubtitle: "100% Vietnamese for local recruiters",
      enTitle: "English Portfolio (EN)",
      enSubtitle: "100% English for global & FDI employers",
      published: "Published",
      notCreated: "Not created",
      activeNoticeVi: "Editing your Vietnamese (VI) Portfolio — stored independently from English.",
      activeNoticeEn: "Editing your English (EN) Portfolio — stored independently from Vietnamese.",
    },
    configCardTitle: "Template & Public URL Settings",
    slugLabel: "Public URL Slug",
    slugPlaceholderVi: "alex-nguyen-vi",
    slugPlaceholderEn: "alex-nguyen-en",
    slugHelper:
      "Leave blank to auto-generate a separate language-scoped slug (-vi / -en) without overwriting the other version.",
    invalidSlug: "Slug may only contain lowercase letters, numbers, and hyphens (e.g. alex-nguyen-en).",
    submitUpdateVi: "Regenerate Vietnamese Portfolio with AI",
    submitCreateVi: "Generate Vietnamese Portfolio (Web + PDF + QR)",
    submitUpdateEn: "Regenerate English Portfolio with AI",
    submitCreateEn: "Generate English Portfolio (Web + PDF + QR)",
    stepperTitle: "AI is localizing 100% of your Portfolio & generating PDF/QR...",
    steps: [
      "Step 1: Aggregating Profile, Experience, Education & Certifications",
      "Step 2: AI writing & translating 100% of sections into the selected language",
      "Step 3: Publishing dedicated Public URL, A4 PDF Portfolio, and QR Code",
    ],
    emptyTitleVi: "Vietnamese Portfolio not created yet",
    emptyDescVi:
      "Pick a template on the left and click generate to publish a 100% Vietnamese Portfolio Website, A4 PDF, and QR Code.",
    emptyTitleEn: "English Portfolio not created yet",
    emptyDescEn:
      "Pick a template on the left and click generate so AI translates all Profile, Experience, Education & Certifications into 100% fluent English with its own A4 PDF and QR Code.",
    emptyCta: "Update Profile First",
    legacySyncNotice:
      "This portfolio was generated before full Experience/Education/Certification localization. Click Regenerate on the left to sync 100% single-language content.",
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
        badge: "Leadership & Management",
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
      educations: "Education",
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
      languageLabel: "Language version",
      versionBadgeVi: "Vietnamese Version (VI)",
      versionBadgeEn: "English Version (EN)",
    },
  },
} as const;

export function getPortfolioDict(locale: Locale) {
  return portfolioDict[locale];
}
