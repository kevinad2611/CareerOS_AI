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
      badge: "Nền tảng AI Career đa ngành · 4 Nhóm ngành · 14 Ngành · 59 Chuyên ngành",
      title: "Từ CV chuẩn ATS đến lộ trình 12 tháng và Portfolio song ngữ chuyên nghiệp",
      subtitle:
        "Vòng lặp phát triển sự nghiệp khép kín bằng AI theo cây ngành nghề 3 cấp độ giúp nhân sự Công nghệ, Kinh doanh, Kỹ thuật sản xuất đến Sức khỏe & Giáo dục định vị năng lực và thăng tiến nhanh hơn.",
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
      heading: "Chuẩn hóa cho 4 Nhóm ngành lớn (14 Ngành · 59 Chuyên ngành)",
      subheading:
        "Dữ liệu chuẩn hóa theo cây ngành nghề 3 cấp độ giúp AI chấm ATS, vạch lộ trình 12 tháng và gợi ý chứng chỉ chính xác theo chuyên ngành.",
      challengeTitle: "Bài toán thường gặp",
      outcomeTitle: "Đầu ra từ CareerOS AI",
      items: [
        {
          id: "tech-data",
          label: "Công nghệ & Dữ liệu",
          challenge:
            "CV IT, Phần mềm, AI/Data hay An ninh mạng thường thiên về liệt kê công cụ, thiếu số liệu SLA và kiến trúc hệ thống.",
          outcome:
            "Chuẩn hóa từ khóa ATS, vạch lộ trình 12 tháng lên Cloud/Security/Data Leader và xuất Portfolio song ngữ VI/EN.",
          template: "3 Ngành · 10 Chuyên ngành",
          certs: ["AWS SAA", "CISSP", "Microsoft PL-300"],
        },
        {
          id: "business-marketing-supply-chain",
          label: "Kinh doanh, Marketing & Chuỗi cung ứng",
          challenge:
            "Khó lượng hóa doanh số, ROAS, hiệu suất chuỗi cung ứng hay chỉ số tài chính – nhân sự theo chuẩn doanh nghiệp lớn.",
          outcome:
            "Định lượng KPI kinh doanh trên CV, phân tích Skill Gap và xuất bản Portfolio trưng bày chiến dịch & tác động doanh thu.",
          template: "4 Ngành · 19 Chuyên ngành",
          certs: ["CFA", "CSCP", "Google Ads / Meta Blueprint"],
        },
        {
          id: "engineering-manufacturing-construction",
          label: "Kỹ thuật, Sản xuất & Xây dựng",
          challenge:
            "Kinh nghiệm hiện trường (Cơ khí, Tự động hóa OT/PLC, Xây dựng, Nông nghiệp CNC) khó dịch sang chuẩn ATS quốc tế.",
          outcome:
            "Chuyển đổi kinh nghiệm vận hành nhà máy/dự án sang chuẩn quốc tế (IEC 62443, PMP, Lean Six Sigma) với PDF A4 song ngữ.",
          template: "3 Ngành · 11 Chuyên ngành",
          certs: ["PMP", "ISA/IEC 62443", "Lean Six Sigma"],
        },
        {
          id: "healthcare-education-services",
          label: "Sức khỏe, Giáo dục & Dịch vụ",
          challenge:
            "Hồ sơ chuyên môn Y tế – Dược, Giáo dục, Du lịch – Khách sạn hay Pháp lý cần sự chuẩn mực, rõ chứng chỉ hành nghề.",
          outcome:
            "Xây dựng Hồ sơ & Portfolio học thuật/dịch vụ tinh gọn kèm QR Code chia sẻ nhanh và lộ trình nâng chuẩn năng lực 12 tháng.",
          template: "4 Ngành · 19 Chuyên ngành",
          certs: ["GCP / Clinical", "TESOL", "CIPD / Legal"],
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
      copyright: "CareerOS AI. Nền tảng phát triển sự nghiệp bằng AI chuẩn 3 cấp độ ngành nghề.",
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
      badge: "Cross-Industry AI Career Platform · 4 Groups · 14 Sectors · 59 Specializations",
      title: "From ATS-ready resumes to a 12-month roadmap and bilingual portfolio",
      subtitle:
        "A closed-loop AI career platform built on a 3-level industry taxonomy helping Technology, Business, Engineering, and Healthcare/Education professionals benchmark skills and advance faster.",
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
      heading: "Calibrated for 4 Industry Groups (14 Sectors · 59 Specializations)",
      subheading:
        "A standardized 3-level taxonomy powers accurate ATS scoring, 12-month roadmaps, and domain-specific certifications.",
      challengeTitle: "Common Challenge",
      outcomeTitle: "CareerOS AI Outcome",
      items: [
        {
          id: "tech-data",
          label: "Technology & Data",
          challenge:
            "IT, Software, AI/Data, and Cybersecurity resumes often list tools without quantified SLA, scale, or architecture impact.",
          outcome:
            "Calibrate ATS keywords, build a 12-month Cloud/Data/Security roadmap, and publish separate VI & EN Portfolios.",
          template: "3 Sectors · 10 Specializations",
          certs: ["AWS SAA", "CISSP", "Microsoft PL-300"],
        },
        {
          id: "business-marketing-supply-chain",
          label: "Business, Marketing & Supply Chain",
          challenge:
            "Hard to translate sales growth, ROAS, logistics throughput, or finance/HR KPIs into recruiter-ready achievements.",
          outcome:
            "Quantify business impact on your resume, pinpoint Skill Gaps, and publish an executive Portfolio showcasing campaigns & ROI.",
          template: "4 Sectors · 19 Specializations",
          certs: ["CFA", "CSCP", "Google Ads / Meta Blueprint"],
        },
        {
          id: "engineering-manufacturing-construction",
          label: "Engineering, Manufacturing & Construction",
          challenge:
            "Field experience across Mechanical, OT/PLC Automation, Construction, and Agri-Biotech rarely maps cleanly to international ATS.",
          outcome:
            "Translate plant & project impact into global standards (IEC 62443, PMP, Lean Six Sigma) with bilingual A4 PDF Portfolios.",
          template: "3 Sectors · 11 Specializations",
          certs: ["PMP", "ISA/IEC 62443", "Lean Six Sigma"],
        },
        {
          id: "healthcare-education-services",
          label: "Healthcare, Education & Services",
          challenge:
            "Healthcare, Teaching, Hospitality, and Legal professionals need structured credentials and clear career progression.",
          outcome:
            "Publish a polished Portfolio with QR Code networking and a 12-month upskilling roadmap tailored to your specialty.",
          template: "4 Sectors · 19 Specializations",
          certs: ["GCP / Clinical", "TESOL", "CIPD / Legal"],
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
      copyright: "CareerOS AI. Cross-Industry AI Career Growth Platform.",
      login: "Sign In",
      register: "Sign Up",
    },
  },
} as const;

export function getMarketingDict(locale: Locale) {
  return marketingDict[locale];
}
