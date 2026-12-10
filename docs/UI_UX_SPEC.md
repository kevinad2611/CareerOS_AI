# CareerOS AI — UI/UX & Design System Specification

- **Phiên bản:** MVP 1.0 — Rev 1.1 (Cập nhật song ngữ VI/EN & đồng bộ Dashboard thực tế; căn cứ [01_SRS_CareerOS_AI_v1.0.md](./01_SRS_CareerOS_AI_v1.0.md))
- **Frontend Stack:** Next.js 15 (App Router) + TypeScript (Strict) + Tailwind CSS + Shadcn/UI + Lucide Icons + Custom Typed i18n (`VI | EN`)
- **Triết lý thiết kế:** Precision Career Tech SaaS — Tối giản, độ tương phản rõ ràng, phân cấp thông tin sắc nét, tối ưu hiển thị dữ liệu phức tạp (ATS Score, 12-Month Roadmap, Skill Gap Matrix) cho nhóm kỹ sư và chuyên gia IT.

---

## 1. Design Vibe & Nguyên tắc trải nghiệm

1. **Đáng tin cậy & Kỹ thuật (Technical Clarity):** Giao diện sạch theo chuẩn B2B/Prosumer SaaS hiện đại (tinh gọn như Linear/Vercel), hạn chế màu sặc sỡ gây nhiễu; dùng màu có chủ đích để phân biệt điểm mạnh, lỗ hổng kỹ năng và trạng thái AI.
2. **Minh bạch tiến trình AI (Perceived Speed):** Mọi tác vụ AI (dưới 10 giây) phải có phản hồi tức thì bằng Skeleton kết hợp thanh trạng thái từng bước để người dùng thấy hệ thống đang xử lý thực sự.
3. **Dữ liệu liền mạch (Zero Re-entry):** Kết quả từ CV Analyzer chảy sang User Profile, Career Coach và Portfolio Generator giúp người dùng không phải nhập liệu lặp lại.
4. **Mobile-first, Accessible & Bilingual (`VI | EN`):** Đạt chuẩn tương phản **WCAG 2.1 AA**, vùng chạm tối thiểu `44×44px` trên mobile, hỗ trợ đầy đủ bộ dấu tiếng Việt (`Plus Jakarta Sans` + `JetBrains Mono`) và chuyển đổi mượt mà **Tiếng Việt ↔ English** đồng bộ SSR/CSR không lỗi hydration.

---

## 2. Design Tokens

### 2.1 Bảng màu (Color Palette — Hex)
Hỗ trợ mặc định **Light Mode** sạch sẽ cho công việc và tùy chọn **Dark Mode** qua Tailwind `class` strategy (`dark:`).

| Token | Light Mode Hex | Dark Mode Hex | Vai trò sử dụng |
| :--- | :--- | :--- | :--- |
| `primary` | `#2563EB` | `#3B82F6` | CTA chính, active nav, liên kết, điểm nhấn thương hiệu |
| `primary-hover` | `#1D4ED8` | `#60A5FA` | Trạng thái hover của nút chính |
| `primary-soft` | `#EFF6FF` | `#1E3A8A` | Nền badge highlight, vùng chọn template |
| `secondary` | `#0F172A` | `#F8FAFC` | Tiêu đề trọng tâm, nút phụ độ ưu tiên cao |
| `ai-accent` | `#7C3AED` | `#A78BFA` | Biểu tượng AI Sparkle, nhãn tính năng AI, Premium badge |
| `background` | `#F8FAFC` | `#090D16` | Nền chính toàn trang ứng dụng |
| `surface` | `#FFFFFF` | `#111827` | Nền Card, Modal, Sidebar, Form container |
| `surface-muted` | `#F1F5F9` | `#1E293B` | Nền bảng header, ô input readonly, skeleton base |
| `text-primary` | `#0F172A` | `#F8FAFC` | Văn bản chính, tiêu đề |
| `text-secondary` | `#475569` | `#94A3B8` | Mô tả phụ, nhãn form, metadata |
| `text-muted` | `#94A3B8` | `#64748B` | Placeholder, timestamp, disabled text |
| `border` | `#E2E8F0` | `#1F2937` | Viền card, đường kẻ bảng, divider |
| `success` | `#16A34A` | `#22C55E` | ATS Score ≥ 80, kỹ năng đạt chuẩn, thanh toán thành công |
| `warning` | `#D97706` | `#F59E0B` | ATS Score 60–79, cảnh báo còn 1/5 AI quota, skill gap mức trung bình |
| `error` | `#DC2626` | `#EF4444` | ATS Score < 60, lỗi validation, lỗi hệ thống, hết quota |
| `info` | `#0284C7` | `#38BDF8` | Thông báo hướng dẫn, trạng thái đồng bộ |

### 2.2 Typography
- **Font Sans (UI & Tiếng Việt):** `Plus Jakarta Sans` (fallback `Inter`, `system-ui`, `sans-serif`) qua `next/font/google` với subset `["latin", "vietnamese"]`.
- **Font Mono (Số liệu, ATS Score, URL Slug, Code/Skills):** `JetBrains Mono` qua `next/font/google`.

| Level | Size / Line-height | Weight | Tracking | Ứng dụng |
| :--- | :--- | :--- | :--- | :--- |
| `Display / Hero` | `40px / 48px` (`text-4xl lg:text-5xl`) | `700` | `-0.025em` | Hero Landing Page |
| `H1 (Page Title)` | `28px / 36px` (`text-2xl lg:text-3xl`) | `700` | `-0.02em` | Tiêu đề chính từng trang Dashboard |
| `H2 (Section)` | `20px / 28px` (`text-xl`) | `600` | `-0.015em` | Tiêu đề Card lớn, phân mục |
| `H3 (Card Title)` | `16px / 24px` (`text-base`) | `600` | `-0.01em` | Tiêu đề widget, mục trong Roadmap |
| `Body` | `14px / 22px` (`text-sm`) | `400` | `0` | Nội dung chính trong ứng dụng SaaS |
| `Body Large` | `16px / 26px` (`text-base`) | `400` | `0` | Đoạn mô tả Landing Page, Resume Summary |
| `Caption / Label` | `12px / 16px` (`text-xs`) | `500` | `0.01em` | Badge, table header, helper text |
| `Metric Mono` | `32px / 36px` (`font-mono`) | `700` | `-0.02em` | Điểm ATS Score, giá 99.000đ, Quota counter |

### 2.3 Spacing, Radius & Grid System
- **Base Unit:** `4px` (`space-1` = 4px, `space-2` = 8px, `space-3` = 12px, `space-4` = 16px, `space-6` = 24px, `space-8` = 32px, `space-12` = 48px).
- **Card Padding:** `20px–24px` (`p-5` trên mobile, `p-6` trên desktop).
- **Border Radius:** Input/Button `8px` (`rounded-lg`), Card/Modal `12px` (`rounded-xl`), Badge/Pill `9999px` (`rounded-full`).
- **Layout Grid:**
  - **Marketing (Landing):** Container `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`, 12 cột.
  - **App Shell (Authenticated):** Fixed Left Sidebar `260px` trên desktop (`lg:w-[260px]`), Collapsible Sheet Drawer trên `< 1024px`, Topbar cao `64px` (`h-16`), Main Content `max-w-7xl mx-auto p-4 md:p-6 lg:p-8`.
- **Breakpoints:** `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`, `2xl: 1536px`.

### 2.4 Quy chuẩn Song ngữ (`VI | EN` Localization System)
- **Global `LanguageSwitcher` (`VI | EN`):** Hiển thị dạng segmented toggle tại `LandingNavbar`, `AuthSplitShell`, `DashboardShell` (Topbar desktop & Mobile Drawer) và `PublicPortfolioView` (`/p/[slug]`). Lưu trạng thái đồng thời vào cookie `careeros_locale` (đọc SSR tại `app/layout.tsx`) và `localStorage`.
- **Per-Feature `OutputLanguageSelector`:** Bộ chọn radio 2 cột (`🇻🇳 Tiếng Việt (VI)` | `🇬🇧 English (EN)`) mặc định theo ngôn ngữ giao diện nhưng cho phép người dùng chọn độc lập cho từng lần **Phân tích CV** (`/resume`), **Tạo Career Roadmap & Skill Gap** (`/career`), và **Xuất bản Portfolio Website + PDF A4** (`/portfolio`).

---

## 3. Đặc tả Layout chi tiết từng màn hình

### 3.1 Landing Page (`/`)
- **Navbar Sticky:** Logo CareerOS AI, anchor links (`Tính năng` / `Features`, `Đối tượng` / `Who It's For`, `Bảng giá` / `Pricing`), bộ chuyển ngôn ngữ `LanguageSwitcher` (`VI | EN`), nút `Đăng nhập` / `Sign In` (Ghost) & `Dùng thử miễn phí` / `Start Free` (Primary).
- **Hero Section (2 cột desktop):**
  - Trái: Badge `"AI Career Platform cho nhân sự IT & Engineering"`, H1 giá trị cốt lõi, mô tả ngắn, 2 CTA (`Phân tích CV miễn phí` + `Xem mẫu Portfolio`), social proof (5 lượt AI miễn phí, không cần thẻ).
  - Phải: Interactive Preview Card mô phỏng ATS Score `86/100` + Mini 12-Month Roadmap.
- **4-Step Workflow Strip:** `1. Upload Resume` -> `2. AI Analysis (<10s)` -> `3. 12-Month Roadmap` -> `4. Portfolio + PDF + QR`.
- **Target Roles Tabs (Shadcn `Tabs`):** 5 tab tương ứng 5 User Classes (`IT Support`, `OT Engineer`, `Data Analyst`, `Engineer`, `IT Manager`) hiển thị bài toán và đầu ra mẫu cho từng vai trò.
- **Pricing Section:** 2 Card đối sánh **Free (0 VNĐ — 5 AI requests/tháng)** và **Premium (99.000 VNĐ/tháng — Không giới hạn, thanh toán VNPay/MoMo)** có nhãn `Phổ biến nhất`.
- **Footer:** Thông tin sản phẩm, Điều khoản, Bảo mật, liên hệ hỗ trợ.

### 3.2 Auth Screens (`/login`, `/register`, `/verify-email`, `/forgot-password`)
- **Layout:** Split Screen trên desktop (Trái 45%: Brand showcase + 3 điểm mạnh + link về trang chủ; Phải 55%: Thanh `LanguageSwitcher` `VI | EN` + Form card tối đa `420px`). Trên mobile hiển thị Logo + `LanguageSwitcher` + Form card.
- **Components Shadcn/UI:** `Card`, `Form`, `Input`, `Button`, `Alert`, `Label`.
- **Chi tiết từng trang:**
  - **Login:** Email, Password (có nút toggle ẩn/hiện icon `Eye`/`EyeOff`), link `Quên mật khẩu?`, nút `Đăng nhập`, link chuyển sang Đăng ký.
  - **Register:** Họ tên, Email, Nhóm nghề nghiệp (Select 5 User Classes), Mật khẩu + thanh đo độ mạnh mật khẩu real-time, nút `Tạo tài khoản`.
  - **Verify Email:** Icon `MailCheck`, hiển thị địa chỉ email vừa đăng ký, nút `Gửi lại email xác thực` có đếm ngược 60s, link quay lại đăng nhập.
  - **Forgot / Reset Password:** Bước 1 nhập email nhận link; Bước 2 (từ token email) nhập mật khẩu mới + xác nhận mật khẩu.

### 3.3 Career Dashboard (`/dashboard`)
- **Header:** Lời chào cá nhân hóa (`Xin chào, {full_name}` / `Welcome back, {full_name}`), nút hành động nhanh `Phân tích CV mới` / `Analyze New CV` (`Upload` icon). Kết nối đồng thời 5 query dữ liệu thực (`profile`, `subscription`, `resumes`, `career`, `portfolios`).
- **KPI Overview Grid (`DashboardKpiGrid` — 4 cột desktop, 2 cột tablet, 1 cột mobile):**
  1. **Latest ATS Score:** Điểm số font mono thực tế từ bản phân tích CV gần nhất (`82/100`, đổi màu xanh `≥75`, vàng `≥50`, đỏ `<50`), tên file CV + link xem chi tiết `/resume`.
  2. **AI Quota tháng này:** Hiển thị số lượt **đã dùng** đồng nhất với `QuotaBanner` (`Đã dùng X/5` kèm chú thích `Còn lại Y lượt`; thanh màu đỏ `100%` khi hết `5/5` lượt Free; hoặc `∞` + Badge tím `Premium` khi nâng cấp). Tự động invalidate và cập nhật ngay sau mỗi lượt AI thành công.
  3. **Career Roadmap Progress:** Số hành động đã hoàn thành thực tế (`completed/total`), `Current Role → Target Role`, badge `Readiness %` (khi có Skill Gap) hoặc `Đã khởi tạo` + link mở `/career`.
  4. **Portfolio Status:** Badge `Đã xuất bản` (xanh) / `Bản nháp` / `Chưa xuất bản`, link mở thẳng Public URL `/p/{slug}` và link quản lý `/portfolio`.
- **Quick Start Checklist:** 4 bước tiến trình tự động đánh dấu tick xanh theo dữ liệu thực (Đã chấm điểm ATS -> Hồ sơ ≥ 60% -> Đã tạo Roadmap/Skill Gap -> Đã xuất bản Portfolio).
- **Recent Activity & History (`DashboardActivityPanels` — 2 cột):** Hiển thị tối đa 4 CV đã tải/chấm điểm gần nhất và 4 hành động sắp tới của Career Roadmap 12 tháng (chỉ hiện `EmptyState` khi thực sự chưa có dữ liệu).
- **Bottom Portfolio CTA:** Khi đã xuất bản Portfolio, hiển thị trực tiếp đường dẫn `/p/{slug}` kèm nút `Xem Portfolio` & `Chỉnh sửa Portfolio`.

### 3.4 User Profile Builder (`/profile`)
- **Top Summary Bar:** Thanh % hoàn thiện hồ sơ (`Profile Completeness: 75%`), nút `Lưu thay đổi` (Sticky trên mobile).
- **Navigation Tabs (Shadcn `Tabs`):**
  1. **Thông tin cá nhân:** Họ tên, Title (`title`), Nhóm nghề nghiệp (5 User Classes), Current Role, Target Role, Location, Bio, LinkedIn URL, GitHub URL.
  2. **Kinh nghiệm làm việc:** Danh sách thẻ có nút `Thêm kinh nghiệm`, Dialog/Inline form (Công ty, Vị trí `position`, Thời gian, Checkbox `Đang làm việc`, Mô tả thành tựu dạng bullet).
  3. **Học vấn:** Danh sách trường, chuyên ngành, bằng cấp, thời gian.
  4. **Kỹ năng:** Combobox thêm kỹ năng + Select mức độ (`Beginner` / `Intermediate` / `Advanced` / `Expert`) + số năm; hiển thị dạng Tag/Chip phân nhóm.
  5. **Chứng chỉ:** Tên chứng chỉ, đơn vị cấp, ngày cấp/hết hạn, link xác thực.

### 3.5 AI Resume Analyzer (`/resume`)
- **Trạng thái 1 — Upload, Output Language & History Bar:**
  - **Dropzone Card:** Vùng kéo thả viền nét đứt (`border-dashed`), icon `FileUp`, chấp nhận `.pdf` / `.docx` tối đa `10 MB`. Hiển thị trạng thái upload & trích xuất; xử lý lỗi tường minh qua Toast (không phát sinh unhandled rejection overlay).
  - **Thanh cấu hình phân tích:** Ô nhập `Vị trí mục tiêu (tùy chọn)` + **`OutputLanguageSelector` (`🇻🇳 Tiếng Việt (VI)` | `🇬🇧 English (EN)`)** + nút `Phân tích CV bằng AI`.
  - **Danh sách CV đã tải lên:** Danh sách các file đã tải kèm dung lượng, ngày tải, badge `ATS Score` và nút `Xem lại` / `Phân tích`.
- **Trạng thái 2 — Analysis Result View (Split / Bento Grid):**
  - **Top Hero Card:**
    - Trái: Biểu đồ vòng tròn **ATS Score (0–100)** (đỏ `<60`, cam `60-79`, xanh `>=80`) + 4 thanh điểm thành phần (Keywords, Formatting, Impact, Completeness).
    - Phải: **Resume Summary** (tóm tắt chuyên nghiệp do AI viết) + nút `Sao chép tóm tắt`.
  - **Extracted Skills Card:** Danh sách badge kỹ năng trích xuất từ CV + nút `Đồng bộ vào User Profile`.
  - **2-Column Comparison:**
    - Cột trái (viền xanh nhạt): **Strengths** (Điểm mạnh nổi bật, icon `CheckCircle2`).
    - Cột phải (viền đỏ nhạt): **Weaknesses** (Điểm cần khắc phục, icon `AlertTriangle`).
  - **Actionable Recommendations Card:** Danh sách gợi ý cải thiện theo độ ưu tiên (`High`, `Medium`, `Low`), kèm ví dụ `Trước -> Sau` giúp sửa CV trực tiếp.

### 3.6 AI Career Coach (`/career`)
- **Configuration Bar:** Form gồm `Current Role` (auto-fill từ Profile), mũi tên `->`, `Target Role`, bộ chọn **`OutputLanguageSelector` (`VI` | `EN`)**, 5 Role Presets gợi ý nhanh và nút `Tạo 12-Month Roadmap & Skill Gap` (`Sparkles` icon).
- **Sub-tabs kết quả:**
  1. **12-Month Career Roadmap:**
     - Chia rõ 4 Quý (**Q1: Tháng 1–3**, **Q2: Tháng 4–6**, **Q3: Tháng 7–9**, **Q4: Tháng 10–12**) dạng Accordion hoặc Timeline dọc.
     - Hiển thị tối thiểu **12 hành động cụ thể**, mỗi hành động gồm: Tháng thực hiện, Tiêu đề, Mô tả kết quả đầu ra (Deliverable), Tài nguyên gợi ý, Checkbox đánh dấu hoàn thành.
  2. **Skill Gap Analysis:**
     - Thanh tổng quan độ phù hợp (`Readiness Score: 64%`).
     - Bảng/Card phân loại: **Kỹ năng đã đạt** (Badge xanh) vs **Kỹ năng còn thiếu** (hiển thị Current Level -> Target Level, nhãn ưu tiên `High`/`Medium`/`Low`, gợi ý dự án thực hành).
  3. **Certification Suggestions:**
     - Grid 2–3 cột các thẻ chứng chỉ khuyến nghị (Tên chứng chỉ, Đơn vị cấp, Độ khó, Quý nên thi trong năm, Lý do phù hợp với Target Role).

### 3.7 AI Portfolio Generator (`/portfolio`)
- **Left Control Panel (40% desktop):**
  - **Chọn Template (2×2 Grid Cards):**
    1. `IT Professional` (Sạch, tập trung hệ thống/hạ tầng & uptime)
    2. `Data Analyst` (Tập trung số liệu, KPI, dashboard & tech stack dữ liệu)
    3. `Engineer` (Tập trung kiến trúc, dự án kỹ thuật, GitHub & giải pháp)
    4. `Manager` (Tập trung năng lực lãnh đạo, quy mô team, thành tựu kinh doanh)
  - **Ngôn ngữ xuất bản (`OutputLanguageSelector`):** Chọn `🇻🇳 Tiếng Việt (VI)` hoặc `🇬🇧 English (EN)` áp dụng đồng bộ cho nội dung Website Portfolio và file PDF A4.
  - **Cấu hình Public URL:** Input tiền tố `careeros.ai/p/` + ô nhập `slug` (validate lowercase alphanumeric + hyphen).
  - **Nút hành động chính:** `Tạo Portfolio Website + PDF + QR` / `Cập nhật Portfolio bằng AI`.
- **Right Live Preview & Export Panel (60% desktop):**
  - **Action Toolbar:**
    - Badge ngôn ngữ xuất bản (`VI` / `EN`), nút `Copy URL`, nút `Mở Public Page` (`ExternalLink`), nút `Tải PDF` (`FileDown`), nút `QR Code` (`QrCode` mở `Dialog` hiển thị mã QR lớn + nút tải PNG).
  - **Live Preview Frame:** Khung preview responsive (chuyển đổi chế độ Desktop / Mobile) hiển thị đúng giao diện và tiêu đề mục theo ngôn ngữ của Portfolio.
- **Public Portfolio Page (`/p/[slug]`):** Trang độc lập không có App Sidebar, tải nhanh SSR, hiển thị nút chuyển ngôn ngữ nhãn mục `VI | EN` (mặc định theo `content.language` hoặc query `?lang=vi|en`), đầy đủ Hero, Highlights, About, Core Skills, Projects, Experiences, Certifications, nút tải PDF và liên kết LinkedIn/GitHub.

### 3.8 Subscription & Billing (`/billing` & Upgrade Modal)
- **Current Plan Banner:** Hiển thị gói hiện tại (`Free Plan` hoặc `Premium Plan`), thanh đo AI Quota sử dụng trong tháng (`4/5` hoặc `Không giới hạn`), ngày hết hạn gói (nếu là Premium).
- **Plan Comparison Cards (2 cột):**
  - **Free Plan (`0 VNĐ / tháng`):** 5 lượt AI/tháng, Profile Builder, 1 Portfolio.
  - **Premium Plan (`99.000 VNĐ / tháng`):** Không giới hạn lượt AI (Resume Analysis, Career Roadmap, Skill Gap, Portfolio AI), đầy đủ 4 template + PDF + QR Code, ưu tiên xử lý AI.
- **Payment Method Selector (trong Upgrade Modal / Checkout Card):**
  - Radio Card chọn **VNPay** (Logo VNPay — ATM/QR/Visa/Master) hoặc **MoMo** (Logo MoMo — Ví điện tử/QR).
  - Nút `Thanh toán 99.000 VNĐ`.
- **Payment Return Screen (`/billing/result`):** Hiển thị trạng thái `Đang xác nhận giao dịch...` (polling `GET /subscription/status` tối đa 15s) -> Trạng thái thành công (confetti nhẹ + nút về Dashboard) hoặc thất bại (mã lỗi + nút `Thử lại`).
- **Billing History Table:** Danh sách lịch sử giao dịch (`Ngày`, `Cổng thanh toán`, `Số tiền`, `Trạng thái`).

---

## 4. Quy chuẩn trạng thái UX bắt buộc

| Trạng thái | Quy chuẩn triển khai bắt buộc |
| :--- | :--- |
| **Loading Skeleton (CRUD < 2s)** | Dùng Shadcn `Skeleton` giữ nguyên khung layout Card/Table, cấm hiện màn hình trắng hoặc spinner đơn lẻ giữa trang. |
| **AI Processing State (< 10s)** | Dùng **Multi-step Progress Stepper + Animated Skeleton** (ví dụ Resume Analysis: `Bước 1: Đọc cấu trúc CV` -> `Bước 2: Chấm điểm ATS & kỹ năng` -> `Bước 3: Hoàn thiện đề xuất`), hiển thị thông báo trung thực `"Thường mất 4–8 giây"`. |
| **Empty State** | Mọi danh sách rỗng (chưa có CV, chưa có Roadmap, chưa có Portfolio, chưa có lịch sử giao dịch) phải hiển thị Card viền nét đứt gồm: Icon Lucide `40px`, tiêu đề rõ ràng, mô tả lợi ích 1 câu và **1 Primary CTA**. |
| **Error Boundary** | Cài đặt `error.tsx` ở cấp root và cấp `(dashboard)` layout; hiển thị thông báo thân thiện (hỗ trợ VI/EN), nút `Thử lại` (`reset()`) và mã tham chiếu lỗi (Sentry Event ID). |
| **Toast Notification** | Dùng `Sonner` (tích hợp Shadcn) cố định góc dưới phải trên desktop / trên cùng trên mobile; thời gian hiển thị 4 giây (6 giây cho lỗi); dùng cho Save Profile, Upload xong, Copy Link, Lỗi API. |
| **Quota Limit Warning** | **Cảnh báo sớm:** Khi user Free còn `1/5` lượt, hiện Banner màu `warning` ở đầu trang AI. **Chặn hạn mức:** Khi đã dùng `5/5` lượt hoặc API trả HTTP `402`, mở ngay **Upgrade Paywall Modal** giải thích rõ lý do và cho chọn VNPay/MoMo trong 1 cú bấm. |
| **Mobile-first Responsive** | Dưới `1024px`: Sidebar thu gọn thành Hamburger Drawer (`Sheet`); các bảng dữ liệu (History, Billing, Skill Gap) tự chuyển thành danh sách Card dọc; thanh hành động chính ghim ở đáy màn hình khi cần. |
