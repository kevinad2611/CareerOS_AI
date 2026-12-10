# CareerOS AI — Product Requirements Document (PRD)

- **Phiên bản:** MVP 1.0 — Rev 1.1 (Đồng bộ thực tế sau Phase 7: Local Cloud-Dev & Song ngữ VI/EN; căn cứ [01_SRS_CareerOS_AI_v1.0.md](./01_SRS_CareerOS_AI_v1.0.md) & [05_STS_CareerOS_AI_v1.0.md](./05_STS_CareerOS_AI_v1.0.md))
- **Trạng thái:** Implemented & Verified (Phases 1–7)
- **Chủ sở hữu:** Product & Architecture Team — CareerOS AI
- **Luồng giá trị cốt lõi:** `Upload Resume -> Resume Analysis -> Career Roadmap -> Portfolio Generation -> Premium Subscription`

---

## 1. Tóm tắt bài toán & Tầm nhìn sản phẩm

### 1.1 Bối cảnh & Bài toán
Nhân sự ngành Công nghệ & Kỹ thuật (IT Support, OT Engineer, Data Analyst, Software/System Engineer, IT Manager) tại thị trường Việt Nam và khu vực thường gặp 4 rào cản lớn khi chuyển việc hoặc thăng tiến:
1. **CV thiếu tối ưu ATS:** Viết CV cảm tính, không đo được mức độ tương thích với hệ thống lọc hồ sơ (ATS) và thiếu điểm nhấn định lượng.
2. **Mù mờ lộ trình sự nghiệp:** Biết vị trí mục tiêu (Target Role) nhưng không xác định được khoảng trống kỹ năng (Skill Gap), chứng chỉ cần học và kế hoạch hành động cụ thể trong 12 tháng.
3. **Thiếu Portfolio chuyên nghiệp:** Mất nhiều thời gian xây dựng website cá nhân, xuất bản CV PDF đồng bộ và chia sẻ nhanh khi phỏng vấn/networking.
4. **Công cụ rời rạc:** Phải dùng nhiều công cụ tách biệt (chấm CV, hỏi chatbot chung chung, dựng web portfolio thủ công) mà không có dữ liệu hồ sơ xuyên suốt.

### 1.2 Tầm nhìn sản phẩm (MVP 1.0)
**CareerOS AI** là nền tảng SaaS phát triển sự nghiệp bằng AI theo vòng lặp khép kín hỗ trợ **song ngữ Tiếng Việt – Tiếng Anh (`VI | EN`)**: người dùng tải lên CV một lần, nhận phân tích ATS chuyên sâu trong dưới 10 giây theo ngôn ngữ tùy chọn (`vi` hoặc `en`), tự động hóa lộ trình phát triển 12 tháng kèm phân tích lỗ hổng kỹ năng, xuất bản ngay Portfolio chuyên nghiệp (Website Public URL + PDF A4 song ngữ + QR Code) và mở khóa không giới hạn lượt sử dụng AI với gói Premium 99.000 VNĐ/tháng.

---

## 2. Mục tiêu kinh doanh & KPI kỹ thuật

### 2.1 Mục tiêu kinh doanh (Business KPIs — Giai đoạn đạt PMF)
| Chỉ số | Mục tiêu MVP 1.0 | Ý nghĩa |
| :--- | :--- | :--- |
| Người dùng đăng ký (Registered Users) | **≥ 1.000 users** | Xác thực nhu cầu thị trường |
| Người dùng trả phí (Paid Subscribers) | **≥ 100 users** | Tỷ lệ chuyển đổi Free -> Paid ≥ 10% |
| Doanh thu định kỳ hàng tháng (MRR) | **≥ 10.000.000 VNĐ/tháng** | Căn cứ gói 99.000 VNĐ/tháng (≥ 101 user trả phí) |

### 2.2 KPI kỹ thuật bắt buộc (Technical SLAs — Căn cứ STS v1.0)
| Chỉ số | Ngưỡng đạt chuẩn | Cách xác minh |
| :--- | :--- | :--- |
| Availability | **≥ 99.0%** | Prometheus + Grafana uptime probe |
| API Response Time (CRUD / Non-AI) | **< 2 giây** (p95) | Load test & APM metrics |
| AI Response Time (Analyze / Roadmap / Portfolio) | **< 10 giây** (p95) | `ai_usage_logs.latency_ms` & E2E timing |
| Khả năng mở rộng người dùng | **≥ 10.000 users** | DB indexing & Stateless API |
| Chịu tải kiểm thử (Load Test) | **100 – 500 Concurrent Users** | k6 / Locust trong STS v1.0 |
| Error Rate dưới tải kiểm thử | **< 1.0%** | Báo cáo Load Test |

---

## 3. Nhóm người dùng mục tiêu (5 User Classes)

| # | User Class | Đặc trưng nghề nghiệp | Nhu cầu trọng tâm trên CareerOS AI |
| :--- | :--- | :--- | :--- |
| 1 | **IT Support** | Helpdesk, System Admin sơ cấp, vận hành hạ tầng nội bộ | Tối ưu CV thoát khỏi vai trò hỗ trợ thuần túy, vạch lộ trình 12 tháng lên System/Cloud/Security Engineer |
| 2 | **OT Engineer** | Kỹ sư tự động hóa, SCADA/PLC, mạng công nghiệp (OT/ICS) | Chuẩn hóa kinh nghiệm kỹ thuật hiện trường sang ngôn ngữ ATS, lộ trình chuyển dịch sang IIoT / OT Security |
| 3 | **Data Analyst** | Phân tích dữ liệu kinh doanh, SQL, BI, Python | Chấm điểm CV theo nhóm kỹ năng dữ liệu, phát hiện Skill Gap sang Senior DA/Analytics Engineer, xuất Portfolio Data Analyst |
| 4 | **Engineer** | Software, DevOps, Cloud, QA, Electrical/Mechanical Engineer | Nhấn mạnh tác động kỹ thuật trong CV, xác định chứng chỉ giá trị cao, dựng Portfolio Engineer kèm dự án thực tế |
| 5 | **IT Manager** | Team Lead, Tech Lead, Project/IT Manager | Chuyển dịch ngôn ngữ CV sang năng lực quản trị/ngân sách/chiến lược, xây Portfolio phong cách Manager kèm QR Code networking |

---

## 4. Sơ đồ luồng người dùng (User Flows — 4 Kịch bản UAT cốt lõi)

### 4.1 Luồng tổng quan vòng đời người dùng
```mermaid
flowchart LR
    A[Landing Page] --> B[Register & Verify Email]
    B --> C[Career Dashboard]
    C --> D[UAT-01: Upload & Analyze Resume]
    D --> E[Sync / Edit User Profile]
    E --> F[UAT-02: 12-Month Career Roadmap & Skill Gap]
    F --> G[UAT-03: Generate Portfolio Website/PDF/QR]
    D -. Hết 5 lượt Free .-> H[UAT-04: Upgrade Premium 99k VNPay/MoMo]
    F -. Hết 5 lượt Free .-> H
    G -. Hết 5 lượt Free .-> H
    H --> C
```

### 4.2 Chi tiết 4 kịch bản UAT cốt lõi

#### UAT-01: Resume Analysis (Phân tích CV bằng AI)
1. Người dùng đăng nhập thành công -> vào màn hình **AI Resume Analyzer**.
2. Chọn hoặc kéo thả file CV định dạng `.pdf` hoặc `.docx` (≤ 10 MB) -> Frontend gọi `POST /api/v1/resume/upload`.
3. Hệ thống lưu file lên Cloudflare R2 (hoặc `.local_storage/` khi `APP_ENV=development` chưa cấu hình R2), trích xuất nội dung văn bản và trả về `resume_id`.
4. Người dùng chọn ngôn ngữ đầu ra (`Tiếng Việt (VI)` hoặc `English (EN)`, mặc định theo ngôn ngữ giao diện), nhập `target_role` (tùy chọn) và nhấn **Phân tích CV bằng AI** -> Frontend gọi `POST /api/v1/resume/analyze`.
5. Backend kiểm tra AI Quota (Free còn lượt hoặc Premium), định tuyến qua AI Gateway (`GPT-5` -> fallback `Claude` -> fallback provider đã cấu hình key như `Gemini`).
6. Trong **< 10 giây**, UI hiển thị: **ATS Score (0–100)**, **Resume Summary**, **Extracted Skills**, **Strengths**, **Weaknesses**, và **Actionable Recommendations** đúng ngôn ngữ đã chọn.
7. Quota của user Free giảm 1 lượt (tự động làm mới trên Dashboard & Banner) và ghi log vào `ai_usage_logs`.

#### UAT-02: Career Roadmap & Skill Gap (Cố vấn lộ trình 12 tháng)
1. Người dùng mở **AI Career Coach**, hệ thống tự điền `Current Role` và kỹ năng từ Profile/CV (cho phép chỉnh sửa), chọn ngôn ngữ đầu ra (`VI` | `EN`) và nhập `Target Role` (ví dụ: `IT Support` -> `Cloud Security Engineer`).
2. Người dùng nhấn **Tạo 12-Month Roadmap & Skill Gap** -> gọi `POST /api/v1/career/roadmap` và `POST /api/v1/career/skill-gap` kèm `language: "vi" | "en"`.
3. Backend kiểm tra AI Quota, truy vấn chuẩn kỹ năng/embedding qua Qdrant (BGE-M3), định tuyến AI Gateway (`GPT-5` cho Roadmap, `Gemini` cho Skill Gap, kèm fallback tự động).
4. Trong **< 10 giây**, UI hiển thị:
   - **12-Month Career Roadmap** chia theo 4 quý / 12 tháng với **≥ 12 hành động cụ thể** (hỗ trợ đánh dấu hoàn thành từng milestone qua `PATCH /api/v1/career/roadmap/{id}/milestones`).
   - **Skill Gap Analysis** đối chiếu kỹ năng hiện tại vs kỹ năng còn thiếu (mức ưu tiên High/Medium/Low).
   - **Certification Suggestions** danh sách chứng chỉ khuyến nghị kèm lý do & thời điểm thi.

#### UAT-03: Portfolio Generation (Tạo Portfolio đa định dạng song ngữ VI/EN)
1. Người dùng mở **AI Portfolio Generator**, rà soát dữ liệu lấy từ Profile & CV.
2. Chọn 1 trong **4 Templates**: `IT Professional`, `Data Analyst`, `Engineer`, hoặc `Manager`, chọn ngôn ngữ xuất bản (`Tiếng Việt (VI)` hoặc `English (EN)`), nhập `slug` mong muốn (hoặc tự sinh).
3. Nhấn **Tạo Portfolio Website + PDF + QR** -> gọi `POST /api/v1/portfolio/generate` kèm `language: "vi" | "en"`.
4. Backend gọi AI Gateway (`Claude`, kèm fallback tự động) để biên tập nội dung Portfolio đúng ngôn ngữ đã chọn, lưu DB `portfolios` (gồm `content.language`), sinh file **PDF Portfolio A4 song ngữ** (`fpdf2` với font Unicode TTF) & ảnh **QR Code** lưu lên Cloudflare R2 (hoặc local asset ở dev).
5. Người dùng nhận được:
   - **Public Website URL** (`portfolio_url`: `/p/{slug}`) truy cập được không cần đăng nhập, hiển thị đúng nhãn mục theo ngôn ngữ xuất bản và có nút chuyển đổi `VI | EN` cho nhà tuyển dụng (hỗ trợ `?lang=vi|en`).
   - Nút tải xuống **PDF Portfolio** (`pdf_url`).
   - Ảnh **QR Code** (`qr_url`) quét mở đúng Public URL và nút tải xuống.

#### UAT-04: Subscription Upgrade (Nâng cấp gói Premium 99.000 VNĐ/tháng)
1. Người dùng Free đã dùng hết 5 lượt AI/tháng (hoặc chủ động bấm nút **Nâng cấp Premium**).
2. Tại màn hình Subscription, người dùng xem so sánh gói Free (5 AI req/tháng) vs Premium (99.000 VNĐ/tháng, không giới hạn), chọn cổng thanh toán **VNPay** hoặc **MoMo**.
3. Nhấn **Thanh toán ngay** -> gọi `POST /api/v1/subscription/checkout`, nhận `checkout_url` và chuyển hướng sang cổng thanh toán sandbox/production.
4. Người dùng hoàn tất thanh toán -> Cổng thanh toán gửi IPN/Webhook về Backend (xác thực chữ ký HMAC, ghi `payments`, cập nhật `subscriptions.plan = 'premium'`, `status = 'active'`, ghi `audit_logs`).
5. Người dùng quay lại CareerOS AI -> gọi `GET /api/v1/subscription/status` hiển thị trạng thái **Premium Active**, AI Quota chuyển sang **Unlimited**, có thể gọi AI Resume/Roadmap/Portfolio tiếp ngay lập tức.

---

## 5. Đặc tả 6 phân hệ MVP & Yêu cầu chức năng (SF-01 đến SF-06 | FR-001 đến FR-025)

### SF-01: Authentication (FR-001 – FR-005)
**User Story:** Là người dùng mới hoặc đã có tài khoản, tôi muốn đăng ký, xác thực email, đăng nhập an toàn, duy trì phiên đăng nhập và khôi phục mật khẩu để bảo vệ dữ liệu sự nghiệp cá nhân.

| Mã FR | Chức năng | Endpoint liên kết |
| :--- | :--- | :--- |
| **FR-001** | Đăng ký tài khoản bằng Email & Mật khẩu (Supabase Auth) | `POST /api/v1/auth/register` |
| **FR-002** | Xác thực Email (Email Verification) kích hoạt tài khoản | `POST /api/v1/auth/verify-email` |
| **FR-003** | Đăng nhập trả về JWT Access Token & Refresh Token | `POST /api/v1/auth/login` |
| **FR-004** | Làm mới phiên (Refresh Token) & Đăng xuất thu hồi phiên | `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout` |
| **FR-005** | Khôi phục mật khẩu qua email (Forgot / Reset Password) | `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password` |

**Acceptance Criteria (Tiêu chí nghiệm thu):**
- [x] **FR-001:** Đăng ký thành công với email hợp lệ và mật khẩu mạnh (≥ 8 ký tự, gồm chữ hoa, chữ thường, số); email trùng trả về HTTP `409 Conflict`; tự động khởi tạo bản ghi `users`, `user_profiles` trống và `subscriptions` gói `free`.
- [x] **FR-002:** Gửi email xác thực sau đăng ký; tài khoản chưa xác thực nhận thông báo rõ ràng và có nút gửi lại email xác thực.
- [x] **FR-003:** Đăng nhập đúng thông tin trả về `access_token`, `refresh_token`, thông tin user trong `< 2s`; hỗ trợ xác thực JWT **ES256 JWKS** (Supabase Cloud) và fallback HS256; sai mật khẩu trả về HTTP `401 Unauthorized` không lộ email có tồn tại hay không; bật rate limiting chống brute-force.
- [x] **FR-004:** Refresh Token hợp lệ cấp mới Access Token thành công; gọi `/auth/logout` thu hồi session, Access/Refresh Token cũ không còn dùng được.
- [x] **FR-005:** Gửi link đặt lại mật khẩu có thời hạn (TTL ≤ 1 giờ); đặt lại mật khẩu thành công cho phép đăng nhập bằng mật khẩu mới ngay lập tức.

---

### SF-02: User Profile (FR-006 – FR-010)
**User Story:** Là chuyên gia IT/Engineering, tôi muốn quản lý đầy đủ hồ sơ cá nhân (thông tin cơ bản, kinh nghiệm, học vấn, kỹ năng, chứng chỉ) làm nguồn dữ liệu chuẩn cho Career Coach và Portfolio Generator.

| Mã FR | Chức năng | Endpoint liên kết |
| :--- | :--- | :--- |
| **FR-006** | Xem và cập nhật thông tin cá nhân (Họ tên, Title, User Class, Current Role, Target Role, Bio, Location, LinkedIn/GitHub) | `GET /api/v1/users/profile`, `PUT /api/v1/users/profile` |
| **FR-007** | Thêm, sửa, xóa Kinh nghiệm làm việc (`experiences`) | `PUT /api/v1/users/profile` |
| **FR-008** | Thêm, sửa, xóa Học vấn (`educations`) | `PUT /api/v1/users/profile` |
| **FR-009** | Quản lý Kỹ năng & mức độ thành thạo (`skills`, `user_skills`) | `PUT /api/v1/users/profile` |
| **FR-010** | Thêm, sửa, xóa Chứng chỉ chuyên môn (`certifications`) | `PUT /api/v1/users/profile` |

**Acceptance Criteria (Tiêu chí nghiệm thu):**
- [x] **FR-006:** `GET /api/v1/users/profile` trả về toàn bộ cấu trúc hồ sơ (personal info + 4 mảng con) trong `< 2s`; hỗ trợ chọn nhóm người dùng trong 5 User Classes chuẩn.
- [x] **FR-007:** Lưu danh sách kinh nghiệm làm việc (công ty, vị trí `position`, từ ngày, đến ngày/hiện tại, mô tả thành tựu); validate `end_date >= start_date`.
- [x] **FR-008:** Lưu danh sách học vấn (trường, chuyên ngành, bằng cấp, năm bắt đầu/tốt nghiệp).
- [x] **FR-009:** Thêm kỹ năng với cấp độ (`beginner`, `intermediate`, `advanced`, `expert`) và số năm kinh nghiệm; tránh trùng lặp kỹ năng cho cùng một user.
- [x] **FR-010:** Lưu chứng chỉ (tên chứng chỉ, tổ chức cấp, ngày cấp, ngày hết hạn, credential URL); dữ liệu lưu thành công hiển thị lại chính xác sau khi reload trang.

---

### SF-03: Resume Analyzer (FR-011 – FR-015)
**User Story:** Là ứng viên IT/Engineering, tôi muốn tải lên CV định dạng PDF/DOCX và nhận phân tích chuẩn ATS kèm điểm số, tóm tắt, kỹ năng trích xuất và gợi ý cải thiện trong dưới 10 giây.

| Mã FR | Chức năng | Endpoint liên kết |
| :--- | :--- | :--- |
| **FR-011** | Upload file CV định dạng PDF/DOCX lên Cloudflare R2 | `POST /api/v1/resume/upload` |
| **FR-012** | Trích xuất nội dung văn bản (Parsing) và lưu cấu trúc thô | `POST /api/v1/resume/upload` |
| **FR-013** | Chấm điểm **ATS Score (0–100)** kèm breakdown chi tiết bằng AI (`GPT-5`, fallback `Claude`) | `POST /api/v1/resume/analyze` |
| **FR-014** | Sinh **Resume Summary** và tự động trích xuất danh sách kỹ năng (**Skill Extraction**) | `POST /api/v1/resume/analyze` |
| **FR-015** | Đưa ra **Strengths**, **Weaknesses** và **Recommendations** cải thiện cụ thể | `POST /api/v1/resume/analyze` |

**Acceptance Criteria (Tiêu chí nghiệm thu):**
- [x] **FR-011:** Chấp nhận file `.pdf` và `.docx` dung lượng `≤ 10 MB`; từ chối định dạng khác hoặc file giả mạo MIME type bằng HTTP `400/422`; file lưu thành công trên Cloudflare R2 (hoặc `.local_storage/` trong môi trường `development` khi chưa cấu hình R2) và ghi metadata vào bảng `resumes`.
- [x] **FR-012:** Trích xuất chính xác nội dung tiếng Anh và tiếng Việt có dấu từ file PDF/DOCX; file PDF scan không có text layer trả thông báo lỗi rõ ràng hướng dẫn tải file có text layer.
- [x] **FR-013:** `POST /api/v1/resume/analyze` (hỗ trợ tùy chọn `language: "vi" | "en"`) trả về `ats_score` kiểu số nguyên `0..100` kèm điểm thành phần (formatting, keywords, impact, completeness) trong thời gian **< 10 giây**; tự động fallback `GPT-5 -> Claude -> provider đã cấu hình key`.
- [x] **FR-014:** Kết quả JSON chứa `summary` (2–4 câu sắc bén đúng ngôn ngữ đã chọn) và mảng `extracted_skills` không rỗng; cho phép 1-click đồng bộ kỹ năng vào User Profile.
- [x] **FR-015:** Kết quả JSON chứa tối thiểu 3 `strengths`, 3 `weaknesses`, và 3 `recommendations` có hành động cụ thể; lưu kết quả vào `resume_analysis`, ghi log vào `ai_usage_logs` và đồng bộ điểm ATS ngay lên Dashboard.

---

### SF-04: Career Coach (FR-016 – FR-018)
**User Story:** Là người dùng muốn thăng tiến hoặc chuyển vai trò, tôi muốn nhập Current Role và Target Role để nhận lộ trình 12 tháng chi tiết, phân tích lỗ hổng kỹ năng và chứng chỉ cần thi.

| Mã FR | Chức năng | Endpoint liên kết |
| :--- | :--- | :--- |
| **FR-016** | Sinh **12-Month Career Roadmap** từ Current Role -> Target Role (`GPT-5`, fallback `Claude`) | `POST /api/v1/career/roadmap` |
| **FR-017** | Phân tích **Skill Gap Analysis** đối chiếu hồ sơ hiện tại với Target Role (`Gemini`, fallback `Claude`, kết hợp Qdrant + BGE-M3) | `POST /api/v1/career/skill-gap` |
| **FR-018** | Gợi ý **Certification Suggestions** phù hợp lộ trình & vai trò mục tiêu | `POST /api/v1/career/roadmap`, `POST /api/v1/career/skill-gap` |

**Acceptance Criteria (Tiêu chí nghiệm thu):**
- [x] **FR-016:** Nhận đầu vào `current_role`, `target_role`, `language: "vi" | "en"` (và context từ Profile/CV), trả về lộ trình 12 tháng trong **< 10 giây** gồm **≥ 12 hành động cụ thể** (ít nhất 1 hành động có milestone rõ ràng cho mỗi tháng 1..12), hỗ trợ đánh dấu hoàn thành từng milestone và lưu vào bảng `career_roadmaps`.
- [x] **FR-017:** Trả về danh sách kỹ năng đã có (`matched_skills`), kỹ năng còn thiếu (`missing_skills` với `current_level`, `required_level`, `priority: high|medium|low`, `recommended_action` đúng ngôn ngữ `vi|en`) trong **< 10 giây** và lưu vào bảng `skill_gaps`.
- [x] **FR-018:** Đề xuất tối thiểu 2–4 chứng chỉ uy tín đúng ngành (ví dụ: CompTIA/AWS/CKA/PL-300/PMP/IEC 62443 tùy 5 User Classes) kèm thời điểm khuyến nghị trong 12 tháng.

---

### SF-05: Portfolio Generator (FR-019 – FR-021)
**User Story:** Là ứng viên muốn gây ấn tượng với nhà tuyển dụng và đối tác, tôi muốn tạo Portfolio Website có URL công khai, xuất bản PDF và mã QR chỉ trong một lần bấm từ dữ liệu hồ sơ của tôi.

| Mã FR | Chức năng | Endpoint liên kết |
| :--- | :--- | :--- |
| **FR-019** | Tạo **Portfolio Website** với Public URL theo **4 Templates** (`IT Professional`, `Data Analyst`, `Engineer`, `Manager`), biên tập nội dung bằng AI (`Claude`) | `POST /api/v1/portfolio/generate`, `GET /api/v1/portfolio/public/{slug}` |
| **FR-020** | Xuất **PDF Portfolio** định dạng chuẩn A4 lưu trên Cloudflare R2 | `POST /api/v1/portfolio/generate` |
| **FR-021** | Tạo **QR Code Portfolio** trỏ về Public URL, lưu trên Cloudflare R2 | `POST /api/v1/portfolio/generate` |

**Acceptance Criteria (Tiêu chí nghiệm thu):**
- [x] **FR-019:** Hỗ trợ chính xác 4 template: `it_professional`, `data_analyst`, `engineer`, `manager` kèm tùy chọn ngôn ngữ `language: "vi" | "en"`; sinh nội dung qua AI Gateway (< 10s); Public URL `/p/{slug}` (`portfolio_url`) mở được ở trình duyệt ẩn danh (không cần đăng nhập) trong `< 2s` với đầy đủ SEO meta tags và bộ chuyển nhãn `VI | EN`.
- [x] **FR-020:** Sinh file PDF Portfolio A4 song ngữ (`pdf_url`, sử dụng `fpdf2` + font Unicode TTF hỗ trợ đầy đủ dấu tiếng Việt và tiêu đề mục VI/EN), lưu trên Cloudflare R2 (hoặc local asset ở dev) và trả về URL tải xuống hoạt động.
- [x] **FR-021:** Sinh ảnh QR Code (`qr_url`) sắc nét lưu trên Cloudflare R2 (hoặc local asset ở dev); khi quét mã QR dẫn đúng về URL công khai `/p/{slug}` của người dùng.

---

### SF-06: Subscription Management (FR-022 – FR-025)
**User Story:** Là người dùng Free, tôi muốn dùng thử tối đa 5 lượt AI miễn phí mỗi tháng và dễ dàng nâng cấp lên gói Premium 99.000 VNĐ/tháng không giới hạn bằng VNPay hoặc MoMo.

| Mã FR | Chức năng | Endpoint liên kết |
| :--- | :--- | :--- |
| **FR-022** | Quản lý gói **Free Plan** (5 AI requests/tháng) và **Premium Plan** (99.000 VNĐ/tháng, không giới hạn) | `GET /api/v1/subscription/status` |
| **FR-023** | Khởi tạo giao dịch thanh toán qua **VNPay** và **MoMo** | `POST /api/v1/subscription/checkout` |
| **FR-024** | Xử lý Callback/IPN thanh toán, cơ chế **Retry** và ghi **Audit Log** | `POST /api/v1/subscription/webhook/vnpay`, `POST /api/v1/subscription/webhook/momo` |
| **FR-025** | Kiểm soát **AI Quota** theo thời gian thực trước khi gọi AI Gateway | Middleware / Guard áp dụng cho SF-03, SF-04, SF-05 |

**Acceptance Criteria (Tiêu chí nghiệm thu):**
- [x] **FR-022:** `GET /api/v1/subscription/status` trả về chính xác `plan` (`free` | `premium`), `status`, `ai_quota_limit` (`5` hoặc `null` cho unlimited), `ai_quota_used`, `ai_quota_remaining`, `expires_at` trong `< 2s`; Frontend tự động đồng bộ lại quota ngay sau mỗi lượt gọi AI thành công.
- [x] **FR-023:** `POST /api/v1/subscription/checkout` với `gateway: "vnpay" | "momo"` tạo bản ghi `payments` (`status = pending`, `amount = 99000`, `currency = VND`) và trả về `checkout_url` hợp lệ.
- [x] **FR-024:** Webhook VNPay/MoMo xác thực chữ ký HMAC bắt buộc, chống xử lý trùng (idempotency bằng `transaction_id`), nâng cấp `subscriptions` lên `premium` (hạn 30 ngày), tự động retry qua Celery nếu lỗi tạm thời, và ghi đầy đủ vào `audit_logs`.
- [x] **FR-025:** Người dùng Free thực hiện thành công 5 lượt AI trong tháng; từ lượt thứ 6 trở đi, hệ thống từ chối trước khi gọi AI provider với HTTP `402 Payment Required` (`code: "AI_QUOTA_EXCEEDED"`); người dùng Premium gọi không giới hạn theo gói.

### Yêu cầu phi chức năng bổ sung đã triển khai (Song ngữ VI / EN)
- [x] **NFR-I18N-01:** Toàn bộ 15 routes giao diện (Landing, Auth, Dashboard, Profile, Resume, Career, Portfolio, Public `/p/[slug]`, Billing) chuyển đổi tức thì giữa **Tiếng Việt (`vi`)** và **Tiếng Anh (`en`)** qua nút `VI | EN`, đồng bộ SSR/CSR bằng cookie `careeros_locale` + `localStorage` không lỗi hydration.
- [x] **NFR-I18N-02:** Các tính năng AI cốt lõi (CV Analysis, Career Roadmap & Skill Gap, Portfolio Website + PDF A4) cung cấp bộ chọn ngôn ngữ đầu ra độc lập (`VI` | `EN`) ngay trên form thao tác.

---

## 6. Ngoài phạm vi MVP 1.0 (Out of Scope — Cấm triển khai)

Để tập trung tối đa nguồn lực nhằm đạt **100 khách hàng trả phí đầu tiên (MRR ≥ 10.000.000 VNĐ/tháng)** và đảm bảo tốc độ ra mắt MVP, các tính năng và mô hình kiến trúc sau **BỊ CẤM TUYỆT ĐỐI** triển khai trong phiên bản 1.0:

1. **Job Marketplace** (Sàn việc làm, đăng tuyển, ứng tuyển trực tiếp).
2. **Recruiter Portal** (Cổng quản lý nhà tuyển dụng, tìm kiếm ứng viên).
3. **Freelancer Marketplace** (Sàn dự án tự do, escrow/đấu thầu).
4. **Mobile App** (Ứng dụng iOS/Android native hoặc React Native/Flutter — chỉ làm Responsive Web App).
5. **Multi-Agent AI** (Hệ thống đa tác tử tự trị phức tạp — chỉ sử dụng AI Gateway tuyến tính có kiểm soát schema).
6. **Microservices Architecture** (Tách nhiều service deploy rời — giữ nguyên Modular Monolith).
7. **Kubernetes (K8s)** (Điều phối container phức tạp — sử dụng Docker Compose trên Hetzner VPS).
8. **Apache Kafka** (Event streaming phân tán — sử dụng Redis + Celery cho hàng đợi bất đồng bộ).
