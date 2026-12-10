# CareerOS AI — UAT Sign-off, Performance & Disaster Recovery Runbook (MVP 1.0)

Tài liệu đối chiếu nghiệm thu **STS v1.0** và quy trình vận hành thực tế theo **Deployment Runbook v1.0** trước và sau khi Go-Live trên **Hetzner VPS + Cloudflare CDN**.

---

## 1. Bảng nghiệm thu 4 Kịch bản UAT cốt lõi (5 User Classes)

| Kịch bản | Nhóm người dùng đại diện | Phạm vi FR | Trạng thái Automated Test |
| :--- | :--- | :--- | :--- |
| **UAT-01: Resume Analysis** | OT Engineer, IT Support | `FR-011` – `FR-015` (+ VI/EN) | Pass (`test_uat01_resume_upload_and_ai_ats_analysis` + Live Gemini `1.83s`) |
| **UAT-02: Career Roadmap & Skill Gap** | Data Analyst, Engineer | `FR-016` – `FR-018` (+ VI/EN) | Pass (`test_uat02_career_roadmap_12_actions`) |
| **UAT-03: Portfolio Generation** | IT Manager, Engineer | `FR-019` – `FR-021` (+ VI/EN PDF) | Pass (`test_uat03_portfolio_generation_and_assets` + `test_fr020_and_fr021_pdf_and_qr_bytes_are_valid` VI/EN) |
| **UAT-04: Subscription Upgrade (VNPay/MoMo)** | IT Support (Free -> Premium 99k) | `FR-022` – `FR-025` | Pass (`test_uat04_free_quota_402_then_vnpay_upgrade_unlocks_premium`) |

### 1.1 Kết quả kiểm định Local Cloud-Dev & Song ngữ VI / EN (Phase 7)
- **Automated Test Suite:** Backend `54/54 passed` (`pytest -q`, `ruff check .` 0 lỗi); Frontend `tsc --noEmit` 0 lỗi, `npm run lint` 0 lỗi/0 cảnh báo, `npm run build` biên dịch thành công `15/15` routes.
- **Supabase Cloud (`ap-southeast-1`) Security Check:** Toàn bộ 16 bảng nghiệp vụ + `alembic_version` (`007_audit`) đã bật **RLS** (`Supabase Security Advisor: 0 errors`), xác thực JWT **ES256 JWKS** hoạt động thực tế, kết nối ổn định qua IPv4 Session Pooler.
- **Live AI Gateway Check:** Kiểm thử thực tế với `GEMINI_API_KEY` (`gemini-3.5-flash-lite`) qua cơ chế tertiary fallback đạt latency **`1.83s`** (vượt chuẩn KPI `< 10s`), vượt qua kiểm định Pydantic `ATSAnalysisLLMOutput`.
- **Dashboard & Song ngữ (`VI | EN`) Smoke Test:**
  - Dashboard đồng bộ dữ liệu thật từ 5 query (`profile`, `subscription`, `resumes`, `career`, `portfolios`) và tự động cập nhật bộ đếm AI Quota (`Đã dùng X/5`) sau mỗi lượt AI.
  - Nút chuyển đổi `VI | EN` hoạt động tức thì trên toàn bộ 15 routes (Landing, Auth, Workspace, Public `/p/[slug]`), giữ trạng thái qua SSR cookie `careeros_locale`.
  - Bộ chọn ngôn ngữ đầu ra độc lập (`VI` | `EN`) hoạt động cho Phân tích CV (`/resume`), Career Coach (`/career`), và Portfolio Website + PDF A4 (`/portfolio`, `/p/[slug]`).

---

## 2. Quy trình Load Test trên UAT (`STS v1.0`: 100 – 500 Concurrent Users)

```bash
pip install locust
export LOADTEST_BEARER_TOKEN="<uat_jwt_token>"
export LOADTEST_PUBLIC_SLUG="demo-engineer"

# Giai đoạn 1: 100 concurrent users (5 phút)
locust -f backend/tests/load/locustfile.py --host https://uat.careeros.ai \
  --users 100 --spawn-rate 10 --run-time 5m --headless

# Giai đoạn 2: 500 concurrent users (5 phút)
locust -f backend/tests/load/locustfile.py --host https://uat.careeros.ai \
  --users 500 --spawn-rate 25 --run-time 5m --headless
```

**Tiêu chí Pass bắt buộc:**
- API CRUD p95 **< 2.000 ms**
- AI Endpoints p95 **< 10.000 ms**
- Error Rate **< 1.0%** (`locustfile.py` tự động trả exit code `1` nếu vi phạm SLA).

---

## 3. Lịch Backup tự động, Rollback & Diễn tập DR (`RPO ≤ 24h`, `RTO ≤ 4h`)

### 3.1 Crontab Backup PostgreSQL 16 hàng ngày (`02:00 UTC`, lưu giữ 7 ngày trên Cloudflare R2)
```cron
0 2 * * * set -a && . /opt/careeros/.env && set +a && /opt/careeros/infra/scripts/backup_db.sh >> /var/log/careeros-backup.log 2>&1
```
- Bật **Bucket Versioning** trên Cloudflare R2 cho bucket `careeros-assets` (CV, PDF Portfolio, QR Code) và `careeros-backups`.

### 3.2 Quy trình Rollback khẩn cấp (< 5 phút)
```bash
# Rollback ứng dụng về Docker Image SHA ổn định trước đó
bash /opt/careeros/infra/scripts/rollback_release.sh <PREVIOUS_COMMIT_SHA>

# Rollback kèm 1 bước Alembic migration nếu release có thay đổi schema
bash /opt/careeros/infra/scripts/rollback_release.sh <PREVIOUS_COMMIT_SHA> --downgrade-db
```

### 3.3 Quy trình Diễn tập Disaster Recovery (`RTO ≤ 4h`, `RPO ≤ 24h`)
1. Khởi tạo Hetzner VPS dự phòng (Ubuntu 24.04 + Docker Engine + Docker Compose) (~15 phút).
2. Clone repository, khôi phục file `.env` từ vault bảo mật (~10 phút).
3. Khởi động `postgres`, `redis`, `qdrant` bằng `docker compose -f infra/docker-compose.prod.yml up -d postgres redis qdrant` (~5 phút).
4. Chạy `bash infra/scripts/restore_db.sh postgres/careeros_<LATEST_TIMESTAMP>.dump.enc` để giải mã AES-256 và khôi phục PostgreSQL (~10–20 phút).
5. Khởi chạy `backend`, `celery_worker`, `frontend`, `nginx`, `prometheus`, `grafana` và seed lại Qdrant benchmarks (`python -m app.modules.ai_gateway.seed_benchmarks`) (~10 phút).
6. Cập nhật bản ghi DNS A Record trên Cloudflare CDN trỏ về IP VPS mới (Cloudflare Proxy cập nhật < 2 phút).
7. Xác minh `GET https://careeros.ai/api/v1/health` trả `200 OK` và đăng nhập thành công -> Tổng thời gian thực tế dự kiến **< 1 giờ** (đạt chuẩn `RTO ≤ 4h`).
