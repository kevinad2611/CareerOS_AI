# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)

## Project Name
CareerOS AI

## Version
SRS v1.0

## Status
Approved for MVP Development

## Standard
IEEE 29148 (Adapted for Startup MVP)

---

# 1. INTRODUCTION

## 1.1 Purpose

Tài liệu này mô tả đầy đủ các yêu cầu chức năng và phi chức năng cho hệ thống CareerOS AI MVP.

Mục tiêu:

- Là nguồn yêu cầu chính thức (Single Source of Truth).
- Là cơ sở thiết kế kiến trúc, phát triển phần mềm và kiểm thử.
- Đảm bảo Product Owner, Architect, Developer và QA cùng hiểu một phạm vi sản phẩm.

---

## 1.2 Product Scope

CareerOS AI là nền tảng SaaS hỗ trợ phát triển sự nghiệp bằng AI.

Các chức năng MVP:

- AI Resume Analyzer
- AI Career Coach
- AI Portfolio Generator
- Subscription Management

Ngoài phạm vi MVP:

- Job Marketplace
- Recruiter Portal
- Freelancer Marketplace
- Mobile App
- Multi-Agent AI
- Microservices
- Kubernetes

---

## 1.3 Stakeholders

| Role | Responsibility |
|--------|--------|
| Product Owner | Định hướng sản phẩm và ưu tiên nghiệp vụ |
| Solution Architect | Kiến trúc hệ thống, bảo mật, AI |
| Full-Stack Developer | Phát triển Frontend, Backend và Database |
| QA Engineer | Kiểm thử và nghiệm thu |
| End User | Sử dụng hệ thống |

---

# 2. OVERALL DESCRIPTION

## 2.1 Product Vision

CareerOS AI giúp người dùng:

```text
Upload Resume
     ↓
Resume Analysis
     ↓
Career Roadmap
     ↓
Portfolio Generation
     ↓
Premium Subscription
```

---

## 2.2 Target Users

### User Class 01

IT Support

### User Class 02

OT Engineer

### User Class 03

Data Analyst

### User Class 04

Engineer

### User Class 05

IT Manager

---

## 2.3 Success Criteria

### Business

- 1.000 người dùng đăng ký
- 100 người dùng trả phí
- MRR ≥ 10.000.000 VNĐ/tháng

### Technical

- Availability ≥ 99%
- API Response < 2 giây
- AI Response < 10 giây

---

# 3. FUNCTIONAL REQUIREMENTS

---

# SF-01 Authentication

## Description

Cho phép người dùng xác thực và quản lý phiên đăng nhập.

### FR-001

Người dùng đăng ký tài khoản.

### FR-002

Người dùng đăng nhập.

### FR-003

Người dùng đăng xuất.

### FR-004

Hệ thống hỗ trợ Refresh Token.

### FR-005

Hệ thống hỗ trợ khôi phục mật khẩu.

### Acceptance Criteria

- JWT hoạt động.
- Refresh Token hoạt động.
- Email Verification hoạt động.

---

# SF-02 User Profile

## Description

Quản lý hồ sơ nghề nghiệp.

### FR-006

Quản lý thông tin cá nhân.

### FR-007

Quản lý kinh nghiệm làm việc.

### FR-008

Quản lý học vấn.

### FR-009

Quản lý kỹ năng.

### FR-010

Quản lý chứng chỉ.

### Acceptance Criteria

Người dùng hoàn thiện được hồ sơ nghề nghiệp.

---

# SF-03 Resume Analyzer

## Description

Phân tích CV bằng AI.

### Inputs

- PDF
- DOCX

### FR-011

Upload Resume.

### FR-012

Trích xuất nội dung CV.

### FR-013

Tính ATS Score.

### FR-014

Sinh Resume Summary.

### FR-015

Đưa ra đề xuất cải thiện CV.

### Outputs

- ATS Score
- Resume Summary
- Skill Extraction
- Recommendations

### Acceptance Criteria

- Thời gian xử lý < 10 giây.
- Kết quả có thể sử dụng thực tế.

---

# SF-04 Career Coach

## Description

Tư vấn lộ trình phát triển nghề nghiệp bằng AI.

### Inputs

- Current Role
- Target Role

### FR-016

Sinh Career Roadmap.

### FR-017

Phân tích Skill Gap.

### FR-018

Đề xuất chứng chỉ phù hợp.

### Outputs

- 12-Month Career Roadmap
- Skill Gap Analysis
- Certification Suggestions

### Acceptance Criteria

Roadmap có tối thiểu 12 hành động cụ thể.

---

# SF-05 Portfolio Generator

## Description

Tạo Portfolio cá nhân từ hồ sơ nghề nghiệp.

### FR-019

Tạo Portfolio Website.

### FR-020

Tạo PDF Portfolio.

### FR-021

Tạo QR Code Portfolio.

### Templates

- IT Professional
- Data Analyst
- Engineer
- Manager

### Acceptance Criteria

Portfolio có URL công khai sử dụng được.

---

# SF-06 Subscription Management

## Description

Quản lý gói dịch vụ và giới hạn sử dụng AI.

### FR-022

Quản lý Free Plan.

### FR-023

Quản lý Premium Plan.

### FR-024

Xử lý thanh toán.

### FR-025

Kiểm soát AI Quota.

### Plans

#### Free

- 5 yêu cầu AI/tháng

#### Premium

- Không giới hạn yêu cầu AI
- Giá dự kiến: 99.000 VNĐ/tháng

### Payment Gateway

- VNPay
- MoMo

### Acceptance Criteria

Thanh toán thành công và quota được cập nhật chính xác.

---

# 4. EXTERNAL INTERFACE REQUIREMENTS

## Authentication API

```http
POST /auth/register
POST /auth/login
POST /auth/refresh
POST /auth/logout
```

---

## User Profile API

```http
GET /users/profile
PUT /users/profile
```

---

## Resume API

```http
POST /resume/upload
POST /resume/analyze
```

---

## Career API

```http
POST /career/roadmap
POST /career/skill-gap
```

---

## Portfolio API

```http
POST /portfolio/generate
```

---

## Subscription API

```http
POST /subscription/checkout
GET /subscription/status
```

---

# 5. DATA REQUIREMENTS

## Mandatory Entities

```text
users
user_profiles

experiences
educations
certifications

skills
user_skills

resumes
resume_analysis

career_roadmaps
skill_gaps

portfolios

subscriptions
payments

ai_usage_logs
audit_logs
```

### Database

- PostgreSQL 16

### Migration

- SQLAlchemy
- Alembic

---

# 6. AI REQUIREMENTS

## AI Gateway

### Models

| Feature | Model |
|----------|----------|
| ATS Score | GPT-5 |
| Career Roadmap | GPT-5 |
| Portfolio Content | Claude |
| CV Rewrite | Claude |
| Skill Gap | Gemini |
| Classification | Ollama |

---

## Prompt Standard

```text
ROLE
CONTEXT
TASK
CONSTRAINTS
OUTPUT_SCHEMA
VALIDATION
```

### Rules

- JSON Output Only
- No Hallucination
- Schema Validation Required
- Token Optimization Required

---

# 7. NON-FUNCTIONAL REQUIREMENTS

## Performance

### NFR-001

API Response Time < 2 seconds.

### NFR-002

AI Response Time < 10 seconds.

---

## Availability

### NFR-003

System Availability ≥ 99%.

---

## Scalability

### NFR-004

Hỗ trợ ít nhất 10.000 người dùng.

---

## Security

### NFR-005

JWT Authentication.

### NFR-006

Password Hashing.

### NFR-007

Rate Limiting.

### NFR-008

OWASP Top 10 Compliance.

---

## Monitoring

### NFR-009

Sentry Error Tracking.

### NFR-010

Grafana Dashboard.

---

# 8. TECHNOLOGY REQUIREMENTS

## Frontend

- NextJS 15
- TypeScript
- TailwindCSS
- ShadCN UI

## Backend

- FastAPI
- PostgreSQL
- Redis
- Celery

## Search & AI

- Qdrant
- BGE-M3

## Storage

- Cloudflare R2

## Authentication

- Supabase Auth

## Monitoring

- Sentry
- Grafana
- Prometheus

## Infrastructure

### MVP

- Hetzner VPS
- Cloudflare CDN

### Scale Phase

- Azure App Service
- Azure PostgreSQL
- Azure Redis
- Azure OpenAI

---

# 9. TESTING REQUIREMENTS

## Functional Testing

- Authentication
- User Profile
- Resume Analyzer
- Career Coach
- Portfolio Generator
- Subscription

## Security Testing

- SQL Injection
- XSS
- JWT Validation
- Rate Limiting

## Performance Testing

- 100 Concurrent Users
- 500 Concurrent Users

### KPI

- API < 2s
- AI < 10s
- Error Rate < 1%

---

# 10. MVP ACCEPTANCE CRITERIA

MVP được xem là hoàn thành khi:

✅ Authentication hoạt động

✅ User Profile hoàn chỉnh

✅ Resume Upload hoạt động

✅ ATS Analysis hoạt động

✅ Career Coach hoạt động

✅ Portfolio Generator hoạt động

✅ Premium Subscription hoạt động

✅ Monitoring hoạt động

✅ Closed Beta hoàn tất

✅ Production Launch thành công

---

# 11. PROJECT SUCCESS CRITERIA

## Business Success

- 1.000 tài khoản đăng ký
- 100 khách hàng trả phí
- MRR ≥ 10 triệu VNĐ/tháng

## Product Success

- Resume Analyzer được sử dụng thực tế
- Career Coach mang lại giá trị nghề nghiệp
- Portfolio Generator được người dùng chia sẻ

## Primary Objective

> Đạt tối thiểu 100 khách hàng trả phí đầu tiên và xác nhận Product-Market Fit trước khi phát triển thêm bất kỳ tính năng nào ngoài phạm vi MVP.