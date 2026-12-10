# CareerOS AI — Iterative Execution Roadmap (PLAN)

- **Phiên bản:** MVP 1.0
- **Nguyên tắc chia nhỏ:** Mỗi task (`- [ ]`) được thiết kế vừa gọn cho **1 phiên làm việc (1 Context Window)** của Google Antigravity Agent, có đầu ra cụ thể và tiêu chí tự kiểm chứng (Self-Verification) rõ ràng để đảm bảo chất lượng mã nguồn cao nhất và không hallucinate.

---

## Phase 1: Infrastructure, Monorepo Setup & Core Config
*Mục tiêu: Dựng khung dự án hoàn chỉnh chạy được local bằng Docker Compose với đầy đủ dịch vụ nền tảng và CI cơ bản.*

- [x] **P1.1 — Khởi tạo Monorepo & Cấu hình chung**
  - *Deliverable:* Tạo cấu trúc thư mục `frontend/`, `backend/`, `infra/`, `docs/`, `.gemini/GEMINI.md`, `.gitignore`, `.env.example` (liệt kê đủ biến Postgres, Redis, Qdrant, Cloudflare R2, Supabase Auth, AI Keys, VNPay/MoMo, Sentry).
  - *Verify:* Cấu trúc thư mục khớp 100% `ARCHITECTURE.md`; không có secret thật trong repo.

- [x] **P1.2 — Khởi tạo Frontend Skeleton (Next.js 15 + Shadcn/UI)**
  - *Deliverable:* Setup Next.js 15 App Router, TypeScript (`strict: true`), Tailwind CSS, Shadcn/UI, Lucide Icons, TanStack Query, Zod, `next/font` (`Plus Jakarta Sans` + `JetBrains Mono`), thiết lập toàn bộ Design Tokens màu sắc trong `globals.css` & `tailwind.config.ts`.
  - *Verify:* `npx tsc --noEmit`, `npm run lint`, `npm run build` pass 100%.

- [x] **P1.3 — Khởi tạo Backend Skeleton (FastAPI Modular Monolith)**
  - *Deliverable:* Setup `pyproject.toml` (FastAPI, SQLAlchemy 2.0 Async, asyncpg, Alembic, Pydantic v2, Celery, Redis, boto3, qdrant-client, ruff, pytest), `app/main.py` với `GET /api/v1/health`, `app/core/config.py`, `database.py`, `exceptions.py`, `rate_limit.py`, cấu trúc thư mục 8 modules.
  - *Verify:* `ruff check .`, `pytest` pass bài test `/api/v1/health`.

- [x] **P1.4 — Docker Compose DEV & Hạ tầng Storage/Vector/Monitoring**
  - *Deliverable:* `infra/docker-compose.dev.yml` (PostgreSQL 16, Redis 7, Qdrant, Ollama, FastAPI, Celery Worker, Next.js), kết nối Cloudflare R2 client (`core/storage.py`), Qdrant + BGE-M3 client (`core/vector.py`), tích hợp Sentry SDK & Prometheus `/metrics` endpoint + cấu hình Grafana cơ bản.
  - *Verify:* `docker compose -f infra/docker-compose.dev.yml up -d` khởi động thành công tất cả service; `/health` và `/metrics` trả HTTP 200.

- [x] **P1.5 — GitHub Actions CI Pipeline**
  - *Deliverable:* Tạo `.github/workflows/ci.yml` tự động chạy cho mọi PR: Frontend (`tsc`, `lint`, `build`) và Backend (`ruff`, `pytest`, kiểm tra Alembic migration).
  - *Verify:* Workflow YAML hợp lệ, các lệnh chạy pass ở local.

---

## Phase 2: Database Migrations (`001`->`007`) & Auth/Profile Module (`SF-01`, `SF-02`)
*Mục tiêu: Hoàn thiện toàn bộ 16 bảng PostgreSQL theo đúng thứ tự DDD v1.0, hoàn tất xác thực người dùng và quản lý hồ sơ.*

- [x] **P2.1 — SQLAlchemy Models & Alembic Migrations `001` đến `004`**
  - *Deliverable:* Khai báo models và viết 4 migration có đủ `upgrade()`/`downgrade()`: `001_users` (`users`), `002_profiles` (`user_profiles`, `experiences`, `educations`, `certifications`, `skills`, `user_skills`), `003_resume` (`resumes`, `resume_analysis`), `004_portfolio` (`portfolios`).
  - *Verify:* Chạy `alembic upgrade head` -> `alembic downgrade base` -> `alembic upgrade head` không lỗi.

- [x] **P2.2 — SQLAlchemy Models & Alembic Migrations `005` đến `007`**
  - *Deliverable:* Khai báo models và viết 3 migration tiếp theo: `005_career` (`career_roadmaps`, `skill_gaps`), `006_subscription` (`subscriptions`, `payments`), `007_audit` (`ai_usage_logs`, `audit_logs`); viết `audit/service.py` dùng chung.
  - *Verify:* Kiểm tra đủ 16 bảng, đủ UUID PK, JSONB, TIMESTAMPTZ UTC, FK và Indexes trong PostgreSQL 16; `upgrade`/`downgrade` pass.

- [x] **P2.3 — Backend SF-01 Authentication (FR-001..FR-005)**
  - *Deliverable:* Tích hợp Supabase Auth vào `modules/auth/` với đầy đủ endpoints `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/verify-email`, `POST /auth/forgot-password`, `POST /auth/reset-password`; tự động khởi tạo `user_profiles` và gói `free` trong `subscriptions` khi đăng ký; áp dụng Redis Rate Limiting & ghi `audit_logs`.
  - *Verify:* Unit & Integration tests cho đủ FR-001..FR-005 pass (`pytest`).

- [x] **P2.4 — Frontend SF-01 Auth UI & API Client**
  - *Deliverable:* Xây dựng `src/lib/api-client.ts` (tự động gắn Bearer token + auto-refresh khi 401), middleware bảo vệ route `(dashboard)`, và các màn hình `/login`, `/register`, `/verify-email`, `/forgot-password` validate bằng Zod theo `UI_UX_SPEC.md`.
  - *Verify:* `tsc`, `lint` pass; test trực tiếp luồng đăng ký -> đăng nhập -> refresh -> đăng xuất trên browser.

- [x] **P2.5 — Backend SF-02 User Profile (FR-006..FR-010)**
  - *Deliverable:* Hoàn thiện `GET /api/v1/users/profile` và `PUT /api/v1/users/profile` hỗ trợ cập nhật đồng bộ thông tin cá nhân, `experiences`, `educations`, `skills`/`user_skills`, `certifications`, tự động tính `completeness_score` và chuẩn hóa tên kỹ năng.
  - *Verify:* Integration tests CRUD đầy đủ 5 phần hồ sơ, kiểm tra chống IDOR, response `< 2s`.

- [x] **P2.6 — Frontend SF-02 User Profile Builder**
  - *Deliverable:* Xây dựng màn hình `/profile` gồm Progress Bar hoàn thiện hồ sơ và 5 tab (Thông tin cá nhân, Kinh nghiệm, Học vấn, Kỹ năng, Chứng chỉ) với Shadcn Forms, Zod validation, Toast notification và Empty States.
  - *Verify:* `tsc`, `lint` pass; dữ liệu lưu và hiển thị chính xác sau reload trên cả Desktop và Mobile.

---

## Phase 3: AI Gateway & Core UI Layout
*Mục tiêu: Xây dựng hạ tầng AI Gateway chịu lỗi (Prompt Builder, Router, Fallback, Validator) và bộ khung giao diện Dashboard + Landing Page.*

- [x] **P3.1 — Backend AI Gateway Core (Prompt Builder, Router, Fallback, Validator)**
  - *Deliverable:* Xây dựng `modules/ai_gateway/`:
    - Prompt Builder chuẩn 6 phần (`ROLE`, `CONTEXT`, `TASK`, `CONSTRAINTS`, `OUTPUT_SCHEMA`, `VALIDATION`).
    - Provider Adapters cho `GPT-5`, `Claude`, `Gemini`, `Ollama`.
    - Model Router đúng bảng phân công và cơ chế **Fallback tự động (`GPT-5` lỗi/timeout -> `Claude`)**.
    - Pydantic Output Validator (JSON Output Only) + ghi log vào `ai_usage_logs`.
  - *Verify:* Unit tests mock provider thành công, mock `GPT-5` lỗi chứng minh tự động chuyển sang `Claude` và ghi `fallback_used = true` trong `ai_usage_logs`.

- [x] **P3.2 — Qdrant Vector Seeding & BGE-M3 Embedding Service**
  - *Deliverable:* Triển khai service tạo embedding BGE-M3 và script seed bộ dữ liệu chuẩn kỹ năng (`role_skill_benchmarks`) cho 5 User Classes (`IT Support`, `OT Engineer`, `Data Analyst`, `Engineer`, `IT Manager`) vào Qdrant.
  - *Verify:* Truy vấn semantic search trả về top-K kỹ năng chính xác trong `< 300ms`.

- [x] **P3.3 — Frontend Core App Shell, Shared UX Components & Landing Page**
  - *Deliverable:*
    - Landing Page (`/`) đầy đủ Hero, 4-Step Workflow, 5 User Class Tabs, Pricing Free vs 99k VNĐ.
    - `(dashboard)/layout.tsx` (Sidebar 260px + Mobile Sheet Drawer + Topbar + Quota Indicator + `error.tsx` Error Boundary).
    - Shared UX components: `AiProgressStepper`, `EmptyState`, `QuotaBanner`, `UpgradePaywallModal`.
  - *Verify:* `tsc`, `lint`, `build` pass; kiểm tra responsive Desktop/Mobile và WCAG contrast.

- [x] **P3.4 — Frontend Career Dashboard (`/dashboard`)**
  - *Deliverable:* Màn hình Dashboard tổng hợp 4 KPI Cards (Latest ATS Score, AI Quota Gauge, Career Roadmap Progress, Portfolio Status), Quick Start Checklist cho user mới và Recent Activity.
  - *Verify:* `tsc`, `lint` pass; hiển thị chuẩn cả trạng thái Skeleton, Empty State và có dữ liệu.

---

## Phase 4: Core AI Features (`SF-03`, `SF-04`, `SF-05`)
*Mục tiêu: Hiện thực hóa toàn bộ 3 tính năng AI tạo giá trị cốt lõi bám sát KPI < 10s và 3 kịch bản UAT đầu tiên.*

- [x] **P4.1 — Backend SF-03 Resume Upload & Parser (FR-011, FR-012)**
  - *Deliverable:* `POST /api/v1/resume/upload`, `GET /api/v1/resume`, `GET /api/v1/resume/{id}`; kiểm tra magic bytes PDF/DOCX (`≤ 10MB`), lưu Cloudflare R2, trích xuất text tiếng Việt/Anh bằng `pymupdf` & `python-docx`, lưu bảng `resumes`.
  - *Verify:* Integration tests với file PDF thật, DOCX thật, file quá dung lượng (413) và file giả mạo định dạng (422).

- [x] **P4.2 — Backend SF-03 AI Resume Analyzer (FR-013..FR-015)**
  - *Deliverable:* `POST /api/v1/resume/analyze` đi qua AI Gateway (`GPT-5`, fallback `Claude`), trả về `ats_score` (0–100), `score_breakdown`, `summary`, `extracted_skills`, `strengths`, `weaknesses`, `recommendations`, lưu `resume_analysis`.
  - *Verify:* Output pass strict Pydantic schema; latency `< 10s`; test đủ FR-013..FR-015.

- [x] **P4.3 — Frontend SF-03 AI Resume Analyzer (`/resume`)**
  - *Deliverable:* Dropzone Upload PDF/DOCX, bảng lịch sử CV, `AiProgressStepper`, Bento Grid kết quả (ATS Score Gauge, Summary, Extracted Skills + nút Sync to Profile, Strengths/Weaknesses, Recommendations).
  - *Verify:* `tsc`, `lint` pass; chạy end-to-end kịch bản **UAT-01**.

- [x] **P4.4 — Backend SF-04 AI Career Coach (FR-016..FR-018)**
  - *Deliverable:* `POST /api/v1/career/roadmap` (`GPT-5`, fallback `Claude`, đảm bảo **≥ 12 hành động** phân bổ 12 tháng + Certification Suggestions), `POST /api/v1/career/skill-gap` (`Gemini`, fallback `Claude`, kết hợp Qdrant + BGE-M3), `GET /api/v1/career/roadmap`, cập nhật trạng thái hoàn thành milestone.
  - *Verify:* Validator chặn nếu `< 12` hành động; latency `< 10s`; `pytest` pass đủ FR-016..FR-018.

- [x] **P4.5 — Frontend SF-04 AI Career Coach (`/career`)**
  - *Deliverable:* Form chọn Current Role -> Target Role, giao diện 12-Month Career Roadmap theo 4 Quý có checkbox tiến độ, Skill Gap Matrix (Matched vs Missing + Priority badges), thẻ Certification Suggestions.
  - *Verify:* `tsc`, `lint` pass; chạy end-to-end kịch bản **UAT-02**.

- [x] **P4.6 — Backend SF-05 Portfolio Generator, PDF & QR Code (FR-019..FR-021)**
  - *Deliverable:* `POST /api/v1/portfolio/generate` (`Claude` qua AI Gateway + fallback, hỗ trợ 4 templates: `it_professional`, `data_analyst`, `engineer`, `manager` và tùy chọn `language: "vi" | "en"`), `GET /api/v1/portfolio`, `GET /api/v1/portfolio/public/{slug}` (Public); sinh **PDF Portfolio A4** (`fpdf2` với font Unicode TTF hỗ trợ đầy đủ dấu tiếng Việt & tiêu đề mục VI/EN) và **QR Code** (`qrcode`) lưu lên Cloudflare R2 (hoặc `.local_storage/` ở dev).
  - *Verify:* Integration test tạo đủ 4 templates, kiểm tra file PDF tải mở được không lỗi font cho cả VI & EN, QR Code giải mã đúng Public URL.

- [x] **P4.7 — Frontend SF-05 Portfolio Builder (`/portfolio`) & Public Website (`/p/[slug]`)**
  - *Deliverable:* Màn hình chọn 4 Template, cấu hình slug, Live Preview Desktop/Mobile, nút Copy Public URL, Download PDF, Dialog QR Code + Download PNG; xây dựng trang Public SSR `/p/[slug]` cho cả 4 template.
  - *Verify:* `tsc`, `lint`, `build` pass; mở `/p/[slug]` ở tab ẩn danh load `< 2s`; hoàn tất kịch bản **UAT-03**.

---

## Phase 5: Billing & Quota (`SF-06 Subscription Management`)
*Mục tiêu: Hoàn thiện cơ chế kiếm tiền (Free 5 lượt/tháng vs Premium 99.000 VNĐ/tháng qua VNPay & MoMo), kiểm soát Quota chặt chẽ và bảo đảm độ tin cậy giao dịch.*

- [x] **P5.1 — Backend AI Quota Guard & Subscription Status (FR-022, FR-025)**
  - *Deliverable:* `GET /api/v1/subscription/status` và FastAPI Dependency `require_ai_quota` áp dụng lên toàn bộ AI endpoints (`SF-03`, `SF-04`, `SF-05`). Đếm chính xác lượt thành công trong tháng UTC từ `ai_usage_logs`; chặn Free user tại lượt thứ 6 bằng HTTP `402 Payment Required` (`code: "AI_QUOTA_EXCEEDED"`); cho phép Premium không giới hạn.
  - *Verify:* Integration test chứng minh user Free gọi 5 lượt thành công -> lượt 6 bị chặn HTTP 402; user Premium vượt qua lượt 6 bình thường.

- [x] **P5.2 — Backend VNPay & MoMo Checkout + Webhooks + Retry/Audit (FR-023, FR-024)**
  - *Deliverable:* `POST /api/v1/subscription/checkout`, `POST /api/v1/subscription/webhook/vnpay` (HMAC-SHA512), `POST /api/v1/subscription/webhook/momo` (HMAC-SHA256); xác minh số tiền `99000` VND, chống xử lý trùng (`idempotency_key` + row lock), Celery task retry tối đa 5 lần nếu đồng bộ lỗi, nâng cấp `subscriptions` lên `premium` (30 ngày) và ghi `audit_logs`.
  - *Verify:* Unit & Integration tests với payload mẫu VNPay/MoMo (chữ ký hợp lệ, chữ ký giả bị từ chối 403, gọi webhook lặp 2 lần vẫn idempotent).

- [x] **P5.3 — Frontend Subscription, Checkout & Quota Paywall (`/billing`, `/billing/result`)**
  - *Deliverable:* Trang `/billing` (Plan Comparison Free vs Premium 99k, chọn VNPay/MoMo, Billing History table), trang `/billing/result` (polling trạng thái giao dịch), kết nối `QuotaBanner` (cảnh báo khi còn 1/5) và `UpgradePaywallModal` (tự bật khi nhận HTTP 402).
  - *Verify:* `tsc`, `lint` pass; chạy end-to-end kịch bản **UAT-04** trên sandbox VNPay & MoMo.

---

## Phase 6: QA, Security/Performance Audit (STS v1.0) & Production Deployment (Runbook v1.0)
*Mục tiêu: Kiểm định chất lượng theo STS v1.0, đạt chuẩn bảo mật/chịu tải và triển khai Production sẵn sàng đón 1.000 người dùng đầu tiên.*

- [x] **P6.1 — Automated Test Suite & Security Audit (OWASP Top 10)**
  - *Deliverable:* Đạt độ phủ test cho toàn bộ 6 phân hệ (`SF-01..SF-06`), rà soát và kiểm thử bảo mật: JWT expiry/revocation, IDOR trên mọi resource, Rate Limiting Redis, MIME magic bytes check, CORS whitelist, Security Headers, HMAC webhook verification, không lộ secrets.
  - *Verify:* Toàn bộ `pytest`, `ruff`, `tsc`, `lint` xanh 100%; hoàn tất checklist OWASP Top 10 không còn lỗ hổng Critical/High.

- [x] **P6.2 — Performance & Load Testing (STS v1.0: 100–500 Concurrent Users)**
  - *Deliverable:* Hoàn thiện kịch bản `backend/tests/load/locustfile.py` mô phỏng 100 -> 500 concurrent users trên môi trường UAT (Hetzner VPS); tối ưu DB indexes, connection pool và Redis caching nếu p95 vượt ngưỡng.
  - *Verify:* Báo cáo Load Test đạt chuẩn: **API CRUD < 2s**, **AI Response < 10s**, **Error Rate < 1%**.

- [x] **P6.3 — UAT Sign-off (4 Core Scenarios)**
  - *Deliverable:* Thực thi và ghi biên bản kiểm thử chấp nhận cho 4 kịch bản UAT trên môi trường UAT (`UAT-01 Resume Analysis`, `UAT-02 Career Roadmap & Skill Gap`, `UAT-03 Portfolio Generation`, `UAT-04 Subscription Upgrade`) đại diện đủ 5 User Classes.
  - *Verify:* 100% Acceptance Criteria trong `PRD.md` (FR-001..FR-025) đạt trạng thái Pass.

- [x] **P6.4 — Production Infra, CI/CD Deploy & Monitoring (Hetzner + Cloudflare)**
  - *Deliverable:* `infra/docker-compose.prod.yml`, `.github/workflows/deploy.yml`, cấu hình Cloudflare CDN + WAF + TLS 1.3 Full Strict, dashboard Grafana + alert rules (Availability < 99%, Error Rate > 1%, API p95 > 2s, AI p95 > 10s), kết nối Sentry Production.
  - *Verify:* Pipeline deploy tự động lên Hetzner VPS thành công; truy cập domain production HTTPS hoạt động ổn định.

- [x] **P6.5 — Backup, Rollback & Disaster Recovery Drill (RPO 24h / RTO 4h)**
  - *Deliverable:* Kích hoạt cronjob `infra/scripts/backup_db.sh` (backup PostgreSQL hàng ngày mã hóa lên R2, retention 7 ngày), bật R2 Bucket Versioning, chạy diễn tập thực tế `restore_db.sh` trên instance staging và kiểm thử rollback Docker image + `alembic downgrade`.
  - *Verify:* Khôi phục thành công DB từ bản backup R2 trong thời gian thực tế **< 4 giờ (RTO)**, dữ liệu toàn vẹn khớp điểm backup gần nhất (**RPO ≤ 24h**).

---

## Phase 7: Local Cloud-Dev Stabilization & Live Smoke Testing (Cách B — Supabase Cloud)
*Mục tiêu: Vận hành và kiểm thử thực tế hệ thống trên máy local Windows không cài Docker (dùng Supabase Cloud Free Tier cho PostgreSQL + Auth) và hoàn thiện độ ổn định trước khi chuyển sang UAT.*

- [x] **P7.1 — GitHub Sync & Local Dev Bootstrap**
  - *Deliverable:* Đẩy toàn bộ mã nguồn MVP 1.0 (Phases 1–6) lên repository `https://github.com/kevinad2611/CareerOS_AI.git` (commit `51f5f95`), thiết lập Python venv (`backend/.venv`), Node dependencies (`frontend/node_modules`) và file cấu hình `.env`, `backend/.env`, `frontend/.env.local` (được gitignore).
  - *Verify:* Backend (`uvicorn` cổng `8000`) và Frontend (`next dev` cổng `3000`) khởi chạy ổn định; `/api/v1/health` trả về `200 OK`.

- [x] **P7.2 — Supabase Cloud Database Schema, RLS & ES256 JWKS Auth**
  - *Deliverable:* Triển khai toàn bộ 16 bảng nghiệp vụ + bảng `alembic_version` (stamped `007_audit`) lên Supabase project `CareerOS_AI` (`ap-southeast-1`), bật Row Level Security (RLS) trên toàn bộ 17 bảng `public`, nâng cấp `backend/app/core/security.py` và `backend/pyproject.toml` (`pyjwt[crypto]`) hỗ trợ xác thực JWT **ES256 JWKS** của Supabase (kèm fallback HS256 cho dev/test).
  - *Verify:* Supabase Security Advisor trả về `0` lỗi bảo mật; đăng ký (`POST /api/v1/auth/register`) và đăng nhập (`POST /api/v1/auth/login`) tạo bản ghi thực tế trong bảng `public.users` + `public.user_profiles` thành công.

- [x] **P7.3 — Cloud `DATABASE_URL` Normalization, IPv4 Session Pooler & CORS-Safe DB Error Handling**
  - *Deliverable:* Chuẩn hóa `DATABASE_URL` cho `asyncpg` + TLS SSL trong `backend/app/core/database.py`, cấu hình Supabase IPv4 Session Pooler (tránh lỗi IPv6-only của direct host trên mạng local), escape ký tự `%` -> `%%` cho `ConfigParser` trong `backend/alembic/env.py`, và bổ sung handler `SQLAlchemyError`/`OSError` -> HTTP `503 DATABASE_UNAVAILABLE` (nằm trong CORS middleware) tại `backend/app/core/exceptions.py`.
  - *Verify:* `alembic current` hiển thị `007_audit (head)`; lỗi kết nối DB trả về JSON chuẩn kèm CORS header thay vì lỗi mạng trình duyệt không rõ nguyên nhân.

- [x] **P7.4 — Dev-Safe Storage Fallback (`R2StorageClient`), Rate Limiter & Resume Upload UX Fix**
  - *Deliverable:* Bổ sung fallback lưu tệp cục bộ `backend/.local_storage/` (gitignored, mount `/api/v1/local-assets` chỉ khi `APP_ENV=development`) trong `backend/app/core/storage.py` và `backend/app/main.py` khi chưa cấu hình Cloudflare R2; hỗ trợ Upstash Redis TLS và bỏ qua an toàn khi Redis offline ở dev trong `backend/app/core/rate_limit.py`; bọc `try/catch` cho `uploadMutation.mutateAsync` tại `frontend/src/features/resume/components/ResumeAnalyzerWorkspace.tsx` để loại bỏ cảnh báo unhandled rejection (`1 Issue`) trên Next.js dev overlay.
  - *Verify:* `ruff check .`, `pytest -q`, `npx tsc --noEmit`, `npm run lint` xanh 100%; tải lên CV PDF/DOCX tại `http://localhost:3000/resume` hoạt động mượt không cần R2 ở môi trường dev.

- [x] **P7.5 — AI Provider Keys, Gemini Model Upgrade & Dashboard Live Data Sync**
  - *Deliverable:* Nâng cấp `AIGatewayService` tự động fallback sang bất kỳ provider AI nào đã cấu hình key (`GEMINI_API_KEY` / `OPENAI_API_KEY` / `ANTHROPIC_API_KEY`) kèm mã lỗi tường minh `AI_PROVIDER_NOT_CONFIGURED`; cập nhật `GEMINI_MODEL_PRIMARY=gemini-3.5-flash-lite`; nối đủ 5 query dữ liệu thật cho Dashboard (`CareerDashboard`, `DashboardKpiGrid`, `DashboardActivityPanels`) và tự động invalidate `subscription-status` sau mỗi lượt AI.
  - *Verify:* Live test Gemini trả JSON hợp lệ trong `1.83s`; Dashboard hiển thị đồng nhất ATS Score, AI Quota (`Đã dùng X/5`), Career Roadmap, Portfolio Status và Quick Start Checklist.

- [x] **P7.6 — Full Bilingual Support (Tiếng Việt / English) across UI, CV Analysis, Career Coach & Portfolio/PDF**
  - *Deliverable:* Xây dựng hệ thống i18n chuẩn TypeScript Strict đồng bộ SSR/CSR (`careeros_locale` cookie + `I18nProvider` + `LanguageSwitcher` trên Landing, Auth, Workspace, Public `/p/[slug]`); bổ sung `OutputLanguage (vi|en)` cho Backend (`resume/analyze`, `career/roadmap`, `career/skill-gap`, `portfolio/generate`, `pdf_qr.py`) và bộ chọn `OutputLanguageSelector` độc lập ngay trên form phân tích CV, Career Coach và tạo Portfolio Website + PDF A4.
  - *Verify:* `ruff check .`, `pytest -q`, `npx tsc --noEmit`, `npm run lint`, `npm run build` xanh 100%; chuyển đổi VI ↔ EN tức thì trên toàn bộ 15 routes và xuất được nội dung AI & PDF theo đúng ngôn ngữ đã chọn.

- [x] **P7.7 — Documentation Sync (`PRD`, `UI_UX_SPEC`, `ARCHITECTURE`, `UAT_AND_DR_RUNBOOK`, `PLAN`)**
  - *Deliverable:* Rà soát và đồng bộ 100% 5 tài liệu kỹ thuật trong `docs/` khớp hoàn toàn với mã nguồn hiện tại: song ngữ VI/EN (UI + CV/Career/Portfolio/PDF), Dashboard live data & quota sync, AI Gateway tertiary fallback (`gemini-3.5-flash-lite`), Supabase Cloud ES256 JWKS + RLS + IPv4 Session Pooler, `fpdf2` Unicode PDF, dev-only `.local_storage/` fallback và kết quả nghiệm thu `54/54 pytest` + `15/15` routes build.
  - *Verify:* Không còn sai lệch giữa tài liệu và mã nguồn thực tế (`git diff --stat docs/`).
