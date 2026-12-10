import type { Locale } from "../types";

export const marketingDict = {
  vi: {
    navbar: {
      features: "Tính năng",
      roles: "Đối tượng",
      pricing: "Bảng giá",
      login: "Đăng nhập",
      startFree: "Dùng thử miễn phí",
    },
    hero: {
      badge: "AI Career Platform cho nhân sự IT & Engineering",
      title: "Từ CV chuẩn ATS đến lộ trình 12 tháng và Portfolio chuyên nghiệp",
      subtitle:
        "Vòng lặp phát triển sự nghiệp khép kín bằng AI giúp nhân sự IT Support, OT Engineer, Data Analyst, Engineer và IT Manager định vị chính xác năng lực và thăng tiến nhanh hơn.",
      primaryCta: "Phân tích CV miễn phí",
      secondaryCta: "Xem gói Premium 99k",
      footnote:
        "Tặng ngay 5 lượt AI miễn phí mỗi tháng · Không cần thẻ tín dụng · Hỗ trợ song ngữ VI/EN · VNPay & MoMo",
    },
    preview: {
      caption: "Xem trước kết quả phân tích AI",
      roadmapTitle: "Lộ trình sự nghiệp 12 tháng (12+ hành động)",
      metrics: [
        { label: "Từ khóa ATS", value: 88 },
        { label: "Bố cục & Độ rõ ràng", value: 92 },
        { label: "Tác động định lượng", value: 80 },
      ],
      roadmap: [
        "Q1 · Linux Hardening & AWS IAM Labs",
        "Q2 · Chứng chỉ AWS Solutions Architect",
        "Q3 · Terraform Guardrails & Dự án SIEM",
        "Q4 · Phỏng vấn thử & Xuất bản Portfolio",
      ],
    },
    steps: [
      {
        step: "01",
        title: "Tải lên CV (PDF/DOCX)",
        description: "Tải lên CV an toàn lên Cloudflare R2, tự động bóc tách cấu trúc chuyên môn.",
      },
      {
        step: "02",
        title: "Phân tích AI (<10s)",
        description: "Chấm điểm ATS 0–100, trích xuất kỹ năng, điểm mạnh/yếu và gợi ý sửa song ngữ VI/EN.",
      },
      {
        step: "03",
        title: "Lộ trình 12 tháng",
        description: "Lộ trình 4 quý tối thiểu 12 hành động cụ thể kèm phân tích Skill Gap & chứng chỉ.",
      },
      {
        step: "04",
        title: "Portfolio + PDF + QR",
        description: "Xuất bản Website Portfolio công khai, file PDF A4 song ngữ và mã QR chia sẻ ngay.",
      },
    ],
    roles: {
      heading: "Thiết kế riêng cho 5 nhóm nhân sự Công nghệ & Kỹ thuật",
      subheading: "Dữ liệu chuẩn hóa theo từng vai trò giúp kết quả AI chính xác, không chung chung.",
      challengeTitle: "Bài toán thường gặp",
      outcomeTitle: "Đầu ra từ CareerOS AI",
      items: [
        {
          id: "it_support",
          label: "IT Support",
          challenge: "CV thiên về mô tả xử lý sự cố hàng ngày, khó bứt phá lên Cloud/Security.",
          outcome: "Chuẩn hóa SLA định lượng, vạch lộ trình 12 tháng lên Cloud Security Engineer.",
          template: "Template: IT Professional",
          certs: ["CompTIA Security+", "AWS SAA"],
        },
        {
          id: "ot_engineer",
          label: "OT Engineer",
          challenge: "Kinh nghiệm SCADA/PLC hiện trường khó khớp từ khóa ATS doanh nghiệp quốc tế.",
          outcome: "Dịch kinh nghiệm OT sang chuẩn IEC 62443 và lộ trình OT/ICS Security Architect.",
          template: "Template: Engineer",
          certs: ["ISA/IEC 62443", "GICSP"],
        },
        {
          id: "data_analyst",
          label: "Data Analyst",
          challenge: "Khó chứng minh chiều sâu kỹ thuật SQL/BI/Python và tác động doanh thu.",
          outcome: "Phát hiện Skill Gap sang Analytics Engineer & xuất Portfolio trưng bày KPI.",
          template: "Template: Data Analyst",
          certs: ["Microsoft PL-300", "dbt Analytics"],
        },
        {
          id: "engineer",
          label: "Engineer",
          challenge: "Thiếu cấu trúc nhấn mạnh kiến trúc hệ thống, hiệu năng và dự án cá nhân.",
          outcome: "Tối ưu CV chuẩn ATS + lộ trình Staff/Platform Engineer + Portfolio kèm GitHub.",
          template: "Template: Engineer",
          certs: ["AWS SAP", "CKAD"],
        },
        {
          id: "it_manager",
          label: "IT Manager",
          challenge: "Cần chuyển dịch ngôn ngữ CV sang quản trị ngân sách, team và chiến lược IT.",
          outcome: "Biên tập Portfolio phong cách lãnh đạo kèm PDF & QR Code chia sẻ khi networking.",
          template: "Template: Manager",
          certs: ["PMP", "ITIL 4", "CISM"],
        },
      ],
    },
    pricing: {
      heading: "Bảng giá minh bạch cho mọi chặng đường sự nghiệp",
      subheading: "Bắt đầu hoàn toàn miễn phí — nâng cấp bất kỳ lúc nào chỉ với 99.000 VNĐ/tháng.",
      freeTitle: "Free Plan",
      premiumTitle: "Premium Plan",
      popular: "Phổ biến nhất",
      perMonth: "VNĐ / tháng",
      freeCta: "Bắt đầu miễn phí",
      premiumCta: "Nâng cấp Premium (VNPay / MoMo)",
      freeFeatures: [
        "5 lượt phân tích AI miễn phí mỗi tháng",
        "Trình xây dựng Hồ sơ cá nhân 5 mục chuẩn hóa",
        "Chấm điểm ATS Score & gợi ý cải thiện CV (VI / EN)",
        "1 Portfolio Website công khai + QR Code",
      ],
      premiumFeatures: [
        "Không giới hạn lượt AI (Resume, Roadmap, Skill Gap, Portfolio)",
        "Đầy đủ 4 Template Portfolio chuẩn ngành + Xuất PDF A4 song ngữ",
        "Tự động dự phòng đa mô hình AI (GPT-5 / Claude / Gemini)",
        "Thanh toán tức thì qua VNPay hoặc ví MoMo",
      ],
    },
    footer: {
      copyright: "CareerOS AI. Nền tảng phát triển sự nghiệp IT & Engineering.",
      login: "Đăng nhập",
      register: "Đăng ký",
    },
  },
  en: {
    navbar: {
      features: "Features",
      roles: "Who It's For",
      pricing: "Pricing",
      login: "Sign In",
      startFree: "Start Free",
    },
    hero: {
      badge: "AI Career Platform for IT & Engineering Professionals",
      title: "From ATS-ready resumes to a 12-month roadmap and recruiter-ready portfolio",
      subtitle:
        "A closed-loop AI career platform built for IT Support, OT Engineers, Data Analysts, Software/Systems Engineers, and IT Managers to benchmark skills and advance faster.",
      primaryCta: "Analyze Resume Free",
      secondaryCta: "View Premium Plan",
      footnote:
        "5 free AI requests every month · No credit card required · Bilingual VI/EN · VNPay & MoMo",
    },
    preview: {
      caption: "Live AI Analysis Preview",
      roadmapTitle: "12-Month Career Roadmap (12+ Actions)",
      metrics: [
        { label: "ATS Keywords", value: 88 },
        { label: "Formatting & Clarity", value: 92 },
        { label: "Quantified Impact", value: 80 },
      ],
      roadmap: [
        "Q1 · Linux Hardening & AWS IAM Labs",
        "Q2 · AWS Solutions Architect Certification",
        "Q3 · Terraform Guardrails & SIEM Project",
        "Q4 · Mock Interviews & Portfolio Launch",
      ],
    },
    steps: [
      {
        step: "01",
        title: "Upload Resume",
        description: "Securely upload PDF/DOCX resumes to Cloudflare R2 with automatic section parsing.",
      },
      {
        step: "02",
        title: "AI Analysis (<10s)",
        description: "Get a 0–100 ATS score, extracted skills, strengths/weaknesses, and VI/EN action tips.",
      },
      {
        step: "03",
        title: "12-Month Roadmap",
        description: "Quarterly plan with 12+ concrete deliverables, Skill Gap analysis, and certifications.",
      },
      {
        step: "04",
        title: "Portfolio + PDF + QR",
        description: "Publish a bilingual public Portfolio Website, downloadable A4 PDF, and QR Code.",
      },
    ],
    roles: {
      heading: "Purpose-built for 5 Technology & Engineering Tracks",
      subheading: "Role-calibrated benchmarks ensure precise, actionable AI recommendations.",
      challengeTitle: "Common Challenge",
      outcomeTitle: "CareerOS AI Outcome",
      items: [
        {
          id: "it_support",
          label: "IT Support",
          challenge: "Resumes read like daily ticket logs, making it hard to break into Cloud/Security.",
          outcome: "Quantify SLA impact and generate a 12-month Cloud Security Engineer roadmap.",
          template: "Template: IT Professional",
          certs: ["CompTIA Security+", "AWS SAA"],
        },
        {
          id: "ot_engineer",
          label: "OT Engineer",
          challenge: "Field SCADA/PLC experience rarely matches international enterprise ATS keywords.",
          outcome: "Translate OT expertise to IEC 62443 standards and an OT/ICS Security Architect plan.",
          template: "Template: Engineer",
          certs: ["ISA/IEC 62443", "GICSP"],
        },
        {
          id: "data_analyst",
          label: "Data Analyst",
          challenge: "Hard to prove SQL/BI/Python technical depth alongside measurable business impact.",
          outcome: "Identify Skill Gaps toward Analytics Engineer and publish a KPI-driven Portfolio.",
          template: "Template: Data Analyst",
          certs: ["Microsoft PL-300", "dbt Analytics"],
        },
        {
          id: "engineer",
          label: "Engineer",
          challenge: "Resumes lack structure highlighting architecture decisions, performance, and scale.",
          outcome: "ATS-optimized resume + Staff/Platform Engineer roadmap + GitHub-linked Portfolio.",
          template: "Template: Engineer",
          certs: ["AWS SAP", "CKAD"],
        },
        {
          id: "it_manager",
          label: "IT Manager",
          challenge: "Need to shift resume language toward budgeting, team leadership, and IT strategy.",
          outcome: "Executive leadership Portfolio with bilingual A4 PDF & networking QR Code.",
          template: "Template: Manager",
          certs: ["PMP", "ITIL 4", "CISM"],
        },
      ],
    },
    pricing: {
      heading: "Transparent pricing for every stage of your career",
      subheading: "Start free forever — upgrade anytime for just 99,000 VND/month.",
      freeTitle: "Free Plan",
      premiumTitle: "Premium Plan",
      popular: "Most Popular",
      perMonth: "VND / month",
      freeCta: "Start for Free",
      premiumCta: "Upgrade to Premium (VNPay / MoMo)",
      freeFeatures: [
        "5 free AI analyses every month",
        "Structured 5-section Career Profile Builder",
        "ATS Score & Resume recommendations (VI / EN)",
        "1 Public Portfolio Website + QR Code",
      ],
      premiumFeatures: [
        "Unlimited AI calls (Resume, Roadmap, Skill Gap, Portfolio)",
        "All 4 industry Portfolio templates + Bilingual A4 PDF export",
        "Automatic multi-model AI resilience (GPT-5 / Claude / Gemini)",
        "Instant checkout via VNPay or MoMo wallet",
      ],
    },
    footer: {
      copyright: "CareerOS AI. AI Career Growth Platform for IT & Engineering.",
      login: "Sign In",
      register: "Sign Up",
    },
  },
} as const;

export function getMarketingDict(locale: Locale) {
  return marketingDict[locale];
}
