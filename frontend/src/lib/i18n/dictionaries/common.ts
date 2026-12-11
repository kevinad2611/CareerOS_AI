import type { Locale } from "../types";

export const commonDict = {
  vi: {
    nav: {
      dashboard: "Tổng quan",
      profile: "Hồ sơ cá nhân",
      resume: "Phân tích & Tạo CV",
      career: "Cố vấn Sự nghiệp AI",
      portfolio: "Hồ sơ Portfolio AI",
      billing: "Gói & Thanh toán",
    },
    shell: {
      workspace: "Không gian làm việc CareerOS AI",
      updateProfile: "Cập nhật hồ sơ",
      logout: "Đăng xuất",
      closeMenu: "Đóng menu",
      openMenu: "Mở menu điều hướng",
    },
    quotaBanner: {
      exhaustedTitle: (limit: number) =>
        `Bạn đã sử dụng hết ${limit}/${limit} lượt AI miễn phí trong tháng`,
      lowTitle: (remaining: number, limit: number) =>
        `Cảnh báo: Bạn chỉ còn ${remaining}/${limit} lượt AI miễn phí trong tháng này`,
      subtitle:
        "Nâng cấp Gói Săn việc Ngắn hạn (49.000 VNĐ/14 ngày) hoặc Premium Tháng (99.000 VNĐ/30 ngày) qua VNPay / MoMo.",
      upgradeCta: "Xem gói nâng cấp",
    },
    paywall: {
      defaultReason: "Bạn đã sử dụng hết 5 lượt AI miễn phí trong tháng này.",
      closeLabel: "Đóng hộp thoại",
      badge: "Nâng cấp CareerOS AI",
      title: "Chọn gói phù hợp nhu cầu của bạn",
      jobHuntTitle: "Gói Săn việc Ngắn hạn",
      jobHuntBadge: "14 ngày",
      jobHuntPrice: "49.000",
      jobHuntDuration: "VNĐ / 14 ngày",
      jobHuntPerks: [
        "Không giới hạn lượt AI trong 14 ngày liên tục",
        "Chấm điểm CV theo JD, tạo CV ATS PDF+DOCX & nháp lộ trình",
      ],
      jobHuntCta: "Chọn Gói 14 ngày (49k)",
      premiumTitle: "Gói Premium Tháng",
      premiumBadge: "Đầy đủ nhất",
      premiumPrice: "99.000",
      perMonth: "VNĐ / 30 ngày",
      perks: [
        "Không giới hạn mọi tác vụ AI suốt 30 ngày",
        "2 bản Portfolio VI & EN độc lập + Tên miền riêng + Thống kê lượt xem & QR",
      ],
      upgradeNow: "Chọn Premium Tháng (99k)",
      later: "Để sau",
    },
    outputLanguage: {
      resumeLabel: "Ngôn ngữ kết quả phân tích CV",
      resumeHelper: "Chọn Tiếng Việt hoặc Tiếng Anh cho bản đánh giá ATS, điểm mạnh/yếu và gợi ý sửa CV.",
      careerLabel: "Ngôn ngữ lộ trình & Thiếu hụt kỹ năng",
      careerHelper: "AI sẽ biên soạn 12 hành động, sản phẩm đầu ra và gợi ý chứng chỉ theo ngôn ngữ đã chọn.",
      portfolioLabel: "Ngôn ngữ nội dung Portfolio & PDF",
      portfolioHelper: "Áp dụng cho cả trang Website Portfolio công khai và file PDF A4 xuất ra.",
    },
  },
  en: {
    nav: {
      dashboard: "Dashboard",
      profile: "User Profile",
      resume: "AI Resume Analyzer",
      career: "AI Career Coach",
      portfolio: "AI Portfolio",
      billing: "Plans & Billing",
    },
    shell: {
      workspace: "CareerOS AI Workspace",
      updateProfile: "Update Profile",
      logout: "Sign Out",
      closeMenu: "Close menu",
      openMenu: "Open navigation menu",
    },
    quotaBanner: {
      exhaustedTitle: (limit: number) =>
        `You have used all ${limit}/${limit} free AI requests this month`,
      lowTitle: (remaining: number, limit: number) =>
        `Heads up: You only have ${remaining}/${limit} free AI request left this month`,
      subtitle:
        "Upgrade to 14-Day Job-Hunt Pass (49,000 VND) or Monthly Premium (99,000 VND) via VNPay / MoMo.",
      upgradeCta: "View Plans",
    },
    paywall: {
      defaultReason: "You have used all 5 free AI requests for this billing month.",
      closeLabel: "Close dialog",
      badge: "Upgrade CareerOS AI",
      title: "Choose the right plan for your goal",
      jobHuntTitle: "14-Day Job-Hunt Pass",
      jobHuntBadge: "14 days",
      jobHuntPrice: "49,000",
      jobHuntDuration: "VND / 14 days",
      jobHuntPerks: [
        "Unlimited AI requests for 14 consecutive days",
        "Unlimited CV-vs-JD match, ATS CV builder (PDF+DOCX) & drafts",
      ],
      jobHuntCta: "Choose 14-Day Pass (49k)",
      premiumTitle: "Monthly Premium",
      premiumBadge: "All-in-One",
      premiumPrice: "99,000",
      perMonth: "VND / 30 days",
      perks: [
        "Unlimited AI requests across all modules for 30 days",
        "Separate VI & EN Portfolios + Custom Domain + View & QR Analytics",
      ],
      upgradeNow: "Choose Monthly Premium (99k)",
      later: "Maybe Later",
    },
    outputLanguage: {
      resumeLabel: "CV Analysis Output Language",
      resumeHelper: "Choose Vietnamese or English for your ATS summary, strengths, weaknesses, and tips.",
      careerLabel: "Roadmap & Skill Gap Language",
      careerHelper: "AI will generate all 12 monthly actions, deliverables, and certification tips in this language.",
      portfolioLabel: "Portfolio Website & PDF Language",
      portfolioHelper: "Applies to your AI-written portfolio copy, public page labels, and exported A4 PDF.",
    },
  },
} as const;

export function getCommonDict(locale: Locale) {
  return commonDict[locale];
}
