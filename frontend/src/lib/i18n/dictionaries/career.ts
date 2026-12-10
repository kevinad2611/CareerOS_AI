import type { Locale } from "../types";

export const careerDict = {
  vi: {
    pageTitle: "AI Career Coach",
    pageSubtitle:
      "Xây dựng lộ trình 12 tháng (≥ 12 hành động cụ thể), phân tích Skill Gap và gợi ý chứng chỉ chuyên ngành song ngữ VI/EN.",
    formTitle: "Định hướng mục tiêu nghề nghiệp",
    currentRoleLabel: "Vị trí hiện tại (Current Role)",
    currentRolePlaceholder: "VD: IT Support Specialist",
    targetRoleLabel: "Vị trí mục tiêu (Target Role)",
    targetRolePlaceholder: "VD: Cloud Security Engineer",
    generateRoadmapCta: "Tạo 12-Month Roadmap",
    analyzeSkillGapCta: "Phân tích Skill Gap",
    validationError: "Vui lòng nhập đầy đủ vị trí hiện tại và vị trí mục tiêu (tối thiểu 2 ký tự).",
    roadmapStepperTitle: "AI đang xây dựng 12-Month Career Roadmap...",
    roadmapSteps: [
      "Bước 1: Đọc hồ sơ kỹ năng & đối chiếu chuẩn ngành",
      "Bước 2: Thiết kế lộ trình 4 quý (≥ 12 hành động thực tế)",
      "Bước 3: Chuẩn hóa JSON Schema & gợi ý chứng chỉ ưu tiên",
    ],
    skillGapStepperTitle: "AI đang phân tích khoảng trống kỹ năng (Skill Gap)...",
    skillGapSteps: [
      "Bước 1: Trích xuất kỹ năng hiện có từ Hồ sơ cá nhân",
      "Bước 2: So sánh với bộ tiêu chuẩn vị trí mục tiêu",
      "Bước 3: Tính điểm sẵn sàng (Readiness Score) & xếp hạng ưu tiên",
    ],
    tabs: {
      roadmap: "Lộ trình 12 tháng",
      skillGap: "Phân tích Skill Gap",
      certifications: "Chứng chỉ gợi ý",
    },
    roadmapTab: {
      emptyTitle: "Chưa có 12-Month Career Roadmap",
      emptyDesc:
        "Nhập vị trí hiện tại và mục tiêu ở khung trên rồi nhấn \"Tạo 12-Month Roadmap\" để nhận lộ trình 4 quý.",
      emptyCta: "Bổ sung kỹ năng trong Hồ sơ",
      progressLabel: (done: number, total: number) => `Tiến độ: ${done}/${total} hành động`,
      monthLabel: (m: number) => `Tháng ${m}`,
      deliverableLabel: "Sản phẩm đầu ra:",
      markDone: "Đánh dấu hoàn thành",
    },
    skillGapTab: {
      emptyTitle: "Chưa có báo cáo Skill Gap",
      emptyDesc:
        "Nhấn \"Phân tích Skill Gap\" để biết bạn đang sẵn sàng bao nhiêu % và cần bù đắp kỹ năng nào trước.",
      emptyCta: "Cập nhật danh sách kỹ năng",
      readinessTitle: "Mức độ sẵn sàng (Readiness Score)",
      matchedTitle: "Kỹ năng đã đáp ứng",
      missingTitle: "Kỹ năng cần bổ sung (theo độ ưu tiên)",
      currentLevel: "Hiện tại",
      requiredLevel: "Yêu cầu",
      priorityHigh: "Ưu tiên cao",
      priorityMedium: "Trung bình",
      priorityLow: "Bổ sung",
    },
    certsTab: {
      emptyTitle: "Chưa có gợi ý chứng chỉ",
      emptyDesc: "Tạo Career Roadmap hoặc phân tích Skill Gap để nhận danh sách chứng chỉ nên thi theo quý.",
      issuer: "Tổ chức cấp:",
      targetQuarter: "Mục tiêu:",
    },
    toasts: {
      roadmapSuccess: "Đã tạo 12-Month Career Roadmap thành công!",
      roadmapError: "Không thể tạo lộ trình sự nghiệp.",
      skillGapSuccess: "Đã hoàn tất phân tích Skill Gap!",
      skillGapError: "Không thể phân tích Skill Gap.",
      milestoneError: "Không thể cập nhật tiến độ hành động.",
    },
  },
  en: {
    pageTitle: "AI Career Coach",
    pageSubtitle:
      "Build a 12-month career roadmap (12+ concrete actions), run Skill Gap analysis, and get certification advice in Vietnamese or English.",
    formTitle: "Define Your Career Transition",
    currentRoleLabel: "Current Role",
    currentRolePlaceholder: "e.g. IT Support Specialist",
    targetRoleLabel: "Target Role",
    targetRolePlaceholder: "e.g. Cloud Security Engineer",
    generateRoadmapCta: "Generate 12-Month Roadmap",
    analyzeSkillGapCta: "Analyze Skill Gap",
    validationError: "Please enter both your current role and target role (at least 2 characters).",
    roadmapStepperTitle: "AI is building your 12-Month Career Roadmap...",
    roadmapSteps: [
      "Step 1: Reviewing your skills against industry role benchmarks",
      "Step 2: Designing a 4-quarter plan with 12+ concrete actions",
      "Step 3: Validating JSON Schema & prioritizing certifications",
    ],
    skillGapStepperTitle: "AI is running Skill Gap Analysis...",
    skillGapSteps: [
      "Step 1: Extracting your current skills from User Profile",
      "Step 2: Benchmarking against target role competencies",
      "Step 3: Calculating Readiness Score & prioritized action gaps",
    ],
    tabs: {
      roadmap: "12-Month Roadmap",
      skillGap: "Skill Gap Analysis",
      certifications: "Certifications",
    },
    roadmapTab: {
      emptyTitle: "No 12-Month Career Roadmap yet",
      emptyDesc:
        "Enter your current and target role above, then click \"Generate 12-Month Roadmap\" for a 4-quarter action plan.",
      emptyCta: "Add Skills in Profile",
      progressLabel: (done: number, total: number) => `Progress: ${done}/${total} actions`,
      monthLabel: (m: number) => `Month ${m}`,
      deliverableLabel: "Deliverable:",
      markDone: "Toggle completion",
    },
    skillGapTab: {
      emptyTitle: "No Skill Gap report yet",
      emptyDesc:
        "Click \"Analyze Skill Gap\" to measure your role readiness score and identify top priority skills to build.",
      emptyCta: "Update Profile Skills",
      readinessTitle: "Role Readiness Score",
      matchedTitle: "Matched Skills",
      missingTitle: "Missing Skills (Prioritized)",
      currentLevel: "Current",
      requiredLevel: "Required",
      priorityHigh: "High Priority",
      priorityMedium: "Medium",
      priorityLow: "Nice to Have",
    },
    certsTab: {
      emptyTitle: "No certification suggestions yet",
      emptyDesc: "Generate a Career Roadmap or Skill Gap report to get prioritized industry certifications.",
      issuer: "Issuer:",
      targetQuarter: "Target:",
    },
    toasts: {
      roadmapSuccess: "12-Month Career Roadmap generated successfully!",
      roadmapError: "Unable to generate career roadmap.",
      skillGapSuccess: "Skill Gap Analysis completed!",
      skillGapError: "Unable to analyze skill gap.",
      milestoneError: "Unable to update milestone status.",
    },
  },
} as const;

export function getCareerDict(locale: Locale) {
  return careerDict[locale];
}
