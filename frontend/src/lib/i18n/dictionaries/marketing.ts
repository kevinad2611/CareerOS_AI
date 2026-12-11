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
      subheading:
        "4 gói phân tầng rõ ràng: bắt đầu miễn phí 5 lượt AI/tháng hoặc nâng cấp 49k · 99k · 299k qua VNPay / MoMo.",
      freeTitle: "Gói Miễn phí",
      jobHuntTitle: "Gói Săn việc Ngắn hạn",
      jobHuntBadge: "14 ngày",
      jobHuntDuration: "VNĐ / 14 ngày",
      jobHuntCta: "Chọn Gói 14 ngày",
      premiumTitle: "Gói Premium Tháng",
      popular: "Khuyên dùng",
      proTitle: "Gói Professional",
      proBadge: "Executive",
      proCta: "Chọn Professional",
      perMonth: "VNĐ / 30 ngày",
      freePerMonth: "VNĐ / tháng",
      freeCta: "Bắt đầu miễn phí",
      premiumCta: "Chọn Premium Tháng",
      freeFeatures: [
        "5 lượt AI/tháng (+ thưởng giới thiệu)",
        "Trải nghiệm lõi: ATS CV, JD Match, Cover Letter, Lộ trình, Phỏng vấn HR/Tech",
        "1 phiên bản Portfolio công khai (VI hoặc EN) + Mã QR",
        "Xem tóm tắt Career Health Score & Referral",
      ],
      jobHuntFeatures: [
        "Không giới hạn lượt AI trong 14 ngày liên tục",
        "CV chuẩn ATS (PDF+DOCX), chấm JD & AI Cover Letter không giới hạn",
        "Lộ trình 12 tháng, Nháp tài liệu & Phỏng vấn HR/Tech không giới hạn",
        "1 phiên bản Portfolio công khai (VI hoặc EN) + Mã QR",
      ],
      premiumFeatures: [
        "Toàn bộ quyền lợi Săn việc suốt 30 ngày",
        "2 bản Portfolio VI & EN độc lập + Tên miền riêng + Thống kê lượt xem & QR",
        "LinkedIn Import & Sync + Gợi ý Học tập & Chứng chỉ",
        "Trí tuệ Lương (Junior→Lead) + Career Analytics đầy đủ",
      ],
      proFeatures: [
        "Toàn bộ quyền lợi Gói Premium Tháng suốt 30 ngày",
        "Phỏng vấn Lãnh đạo (Leadership), Giọng nói (Voice) & cấp Manager/Director",
        "Khung lương Manager/Director, Dự báo Thăng tiến & Kịch bản Đàm phán",
        "Xuất báo cáo Executive Career Analytics (.md) & AI ưu tiên cao nhất",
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
      subheading:
        "4 crystal-clear tiers: start free with 5 AI requests/month or upgrade at 49k · 99k · 299k via VNPay / MoMo.",
      freeTitle: "Free Plan",
      jobHuntTitle: "14-Day Job-Hunt Pass",
      jobHuntBadge: "14 Days",
      jobHuntDuration: "VND / 14 days",
      jobHuntCta: "Choose 14-Day Pass",
      premiumTitle: "Monthly Premium",
      popular: "Recommended",
      proTitle: "Professional",
      proBadge: "Executive",
      proCta: "Choose Professional",
      perMonth: "VND / 30 days",
      freePerMonth: "VND / month",
      freeCta: "Start for Free",
      premiumCta: "Choose Monthly Premium",
      freeFeatures: [
        "5 AI requests/month (+ referral bonus credits)",
        "Core tryout: ATS CV, JD Match, Cover Letter, Roadmap & HR/Tech Interview",
        "1 Public Portfolio version (VI or EN) + QR Code",
        "Career Health Score preview & Referral program",
      ],
      jobHuntFeatures: [
        "Unlimited AI calls for 14 consecutive days",
        "Unlimited ATS CV (PDF+DOCX), JD Match & AI Cover Letter",
        "Unlimited Roadmap, Deliverable Drafts & HR/Tech Interviews",
        "1 Public Portfolio version (VI or EN) + QR Code",
      ],
      premiumFeatures: [
        "Everything in Job-Hunt Pass for 30 days",
        "2 independent VI & EN Portfolios + Custom Domain + View & QR Analytics",
        "LinkedIn Import & Sync + Learning & Certification Engine",
        "Salary Intelligence (Junior→Lead) + Full Career Analytics",
      ],
      proFeatures: [
        "Everything in Monthly Premium for 30 days",
        "Leadership & Voice Mock Interviews + Manager/Director difficulty",
        "Manager/Director Salary Benchmarks, Promotion Forecast & Negotiation",
        "Executive Career Analytics report export (.md) & highest AI priority",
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
