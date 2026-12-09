Software Architecture Document (SAD)
Project
CareerOS AI

Version
1.1

Reference
SRS v1.0

1. Executive Summary
CareerOS AI là nền tảng AI Career Development Platform.

MVP bao gồm:

Resume Analyzer
Career Coach
Portfolio Generator
Subscription
Mục tiêu:

1000 User
100 Paying User
MRR > 10M VNĐ
Kiến trúc:

Modular Monolith
API First
AI Gateway
2. Architecture Principles
AP-01 Simplicity First
Ưu tiên:

Fast Delivery
Low Cost
Easy Maintenance
Không dùng:

Microservices
Kubernetes
Kafka
AP-02 API First
Toàn bộ chức năng thông qua REST API.

AP-03 Security By Design
JWT
HTTPS
Input Validation
Rate Limiting
AP-04 AI Provider Agnostic
Không phụ thuộc vào GPT.

3. C4 Level 1 - System Context
User → CareerOS AI

External Systems:

Supabase Auth
GPT-5
Claude
Gemini
VNPay
MoMo
Cloudflare R2
4. C4 Level 2 - Containers
Frontend:

NextJS
Backend:

FastAPI
Data:

PostgreSQL
Redis
Qdrant
Storage:

Cloudflare R2
AI:

AI Gateway
5. C4 Level 3 - Components
Backend Components:

Auth Module
Profile Module
Resume Module
Career Module
Portfolio Module
Subscription Module
AI Gateway
6. Domain Architecture
User Domain

users
profiles
skills
certifications
Resume Domain

resumes
resume_analysis
Career Domain

career_roadmaps
skill_gaps
Portfolio Domain

portfolios
Billing Domain

subscriptions
payments
7. AI Architecture
Prompt Builder ↓ Model Router ↓ GPT-5 / Claude / Gemini / Ollama ↓ Output Validator

Model Mapping:

Feature	Model
ATS Score	GPT-5
Career Coach	GPT-5
Portfolio	Claude
Skill Gap	Gemini
Classification	Ollama
8. Security Architecture
Authentication

Supabase Auth
JWT
Refresh Token
Protection

HTTPS
TLS 1.3
Rate Limiting
Audit

ai_usage_logs
audit_logs
9. Deployment Architecture
DEV

Docker Compose
UAT

Hetzner VPS
PROD

Cloudflare
Hetzner
PostgreSQL
Redis
Qdrant
R2
10. Monitoring
Sentry
Grafana
Prometheus
11. ADR
ADR-001 Modular Monolith

ADR-002 FastAPI

ADR-003 PostgreSQL

ADR-004 AI Gateway

12. Risks
Risk	Mitigation
AI Cost	Prompt Optimization
GPT Failure	Claude Fallback
DB Load	Redis Cache
Payment Failure	Retry + Audit