import type { Locale } from "../types";

export const commonDict = {
  vi: {
    nav: {
      dashboard: "Dashboard",
      profile: "Hồ sơ cá nhân",
      resume: "AI Resume Analyzer",
      career: "AI Career Coach",
      portfolio: "AI Portfolio",
      billing: "Gói & Thanh toán",
    },
    shell: {
      workspace: "CareerOS AI Workspace",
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
        "Nâng cấp gói Premium 99.000 VNĐ/tháng qua VNPay hoặc MoMo để dùng AI không giới hạn.",
      upgradeCta: "Nâng cấp Premium",
    },
    paywall: {
      defaultReason: "Bạn đã sử dụng hết 5 lượt AI miễn phí trong tháng này.",
      closeLabel: "Đóng hộp thoại",
      badge: "CareerOS Premium",
      title: "Mở khóa AI không giới hạn",
      perMonth: "VNĐ / tháng",
      perks: [
        "Không giới hạn phân tích CV chuẩn ATS (GPT-5 / Claude / Gemini)",
        "Không giới hạn tạo 12-Month Career Roadmap & Skill Gap",
        "Đầy đủ 4 mẫu Portfolio Website + Xuất PDF A4 + QR Code song ngữ",
        "Thanh toán linh hoạt qua VNPay hoặc ví MoMo",
      ],
      upgradeNow: "Nâng cấp ngay (VNPay / MoMo)",
      later: "Để sau",
    },
    outputLanguage: {
      resumeLabel: "Ngôn ngữ kết quả phân tích CV",
      resumeHelper: "Chọn Tiếng Việt hoặc English cho bản đánh giá ATS, điểm mạnh/yếu và gợi ý sửa CV.",
      careerLabel: "Ngôn ngữ lộ trình & Skill Gap",
      careerHelper: "AI sẽ biên soạn 12 hành động, deliverable và gợi ý chứng chỉ theo ngôn ngữ đã chọn.",
      portfolioLabel: "Ngôn ngữ nội dung Portfolio & PDF",
      portfolioHelper: "Áp dụng cho cả trang Portfolio Website công khai và file PDF A4 xuất ra.",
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
        "Upgrade to Premium (99,000 VND/month via VNPay or MoMo) for unlimited AI usage.",
      upgradeCta: "Upgrade to Premium",
    },
    paywall: {
      defaultReason: "You have used all 5 free AI requests for this billing month.",
      closeLabel: "Close dialog",
      badge: "CareerOS Premium",
      title: "Unlock Unlimited AI",
      perMonth: "VND / month",
      perks: [
        "Unlimited ATS Resume Analysis (GPT-5 / Claude / Gemini)",
        "Unlimited 12-Month Career Roadmaps & Skill Gap Analysis",
        "All 4 Portfolio Website Templates + Bilingual A4 PDF & QR Code",
        "Instant checkout via VNPay or MoMo wallet",
      ],
      upgradeNow: "Upgrade Now (VNPay / MoMo)",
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
