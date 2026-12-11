# Business Architecture
## CareerOS AI

Version: 1.1

Status: Enterprise Ready

References:

- 01_SRS_CareerOS_AI_v1.0
- 02_SAD_CareerOS_AI_v1.1
- 07_PRD_Growth_v2.1_Enterprise_Ready
- 08_Product_Roadmap_2027_2029_v1.1

---

# 1. Executive Summary

## Purpose

Tài liệu này xác định kiến trúc nghiệp vụ tổng thể của CareerOS AI.

Mục tiêu:

- Chuẩn hóa Business Capabilities
- Chuẩn hóa Value Streams
- Chuẩn hóa Revenue Architecture
- Chuẩn hóa Operating Model
- Chuẩn hóa Enterprise Expansion Strategy

Tài liệu này là nguồn tham chiếu chính cho:

- Product Architecture
- Domain Model
- AI Blueprint
- Analytics Framework
- Organization Design

---

# 2. Business Vision

## Vision

CareerOS AI trở thành:

```text
Personal Career Operating System
```

hàng đầu Đông Nam Á.

---

## Mission

Giúp người lao động:

- Tăng thu nhập
- Tăng xác suất thăng tiến
- Phát triển kỹ năng đúng hướng
- Nâng cao khả năng cạnh tranh nghề nghiệp
- Ra quyết định nghề nghiệp bằng dữ liệu

---

## Non-Mission

CareerOS không trở thành:

- Job Board
- Recruitment Website
- Social Network
- Learning Management System

---

# 3. Business Value Proposition

CareerOS giúp người dùng trả lời:

```text
Tôi nên làm gì tiếp theo trong sự nghiệp?
```

Thông qua:

```text
Career Data
+
AI Intelligence
+
Career Analytics
+
Actionable Recommendations
=
Career Outcomes
```

---

# 4. Business Capability Map

## Capability Layer

```text
Personal Career Operating System

├── Career Planning
│
│   ├── Resume Analysis
│   ├── ATS Optimization
│   ├── Skill Gap Analysis
│   ├── Career Roadmap
│   ├── Certification Recommendation
│   └── Learning Recommendation Engine
│
├── Career Execution
│
│   ├── Interview Coach
│   │   ├── HR Interview
│   │   ├── Technical Interview
│   │   ├── Leadership Interview
│   │   └── Voice Interview
│   │
│   ├── Promotion Planning
│   │
│   ├── Certification Planning
│   │
│   └── Career Action Tracking
│
├── Career Measurement
│
│   ├── Career Health Score
│   ├── Career Success Score
│   ├── Career Analytics
│   ├── Career Progress Tracking
│   └── Career Alerts
│
├── Career Optimization
│
│   ├── Salary Intelligence
│   │   ├── Salary Benchmark
│   │   ├── Compensation Analytics
│   │   ├── Skill ROI
│   │   ├── Promotion Forecast
│   │   └── Salary Forecast
│   │
│   ├── Career AI Advisor
│   │   ├── Career Advisor
│   │   ├── Promotion Advisor
│   │   ├── Salary Advisor
│   │   └── Learning Advisor
│   │
│   └── Career Outcome Prediction
│
├── Learning Intelligence
│
│   ├── Learning Path Design
│   ├── Certification Mapping
│   ├── Skill Development Planning
│   ├── Course Recommendation
│   ├── Provider Recommendation
│   └── Learning Analytics
│
├── Growth Intelligence
│
│   ├── Referral Program
│   ├── Referral Rewards
│   ├── Referral Analytics
│   └── Growth Experiments
│
├── Talent Intelligence
│
│   ├── Anonymous Talent Profiles
│   ├── Industry Insights
│   ├── Market Intelligence
│   ├── Talent Benchmarking
│   └── Enterprise Benchmarking
│
└── Platform Services

    ├── Authentication
    ├── Subscription
    ├── Billing
    ├── AI Gateway
    ├── Analytics Platform
    ├── Monitoring
    ├── Audit
    └── Data Governance
```

---

# 5. Value Stream Architecture

## Primary Value Stream

### Career Growth Value Stream

```text
Register

↓

Build Profile

↓

Upload Resume

↓

Resume Analysis

↓

Career Roadmap

↓

Learning Plan

↓

Interview Preparation

↓

Career Success

↓

Retention

↓

Referral
```

---

## Revenue Value Stream

```text
User Acquisition

↓

Free Plan

↓

Career Insights

↓

Premium Upgrade

↓

Career Success

↓

Retention

↓

LTV Growth
```

---

# 6. Customer Lifecycle Architecture

## Stage 1 - Acquisition

Goal:

```text
Acquire User
```

Channels:

- Google
- LinkedIn
- Facebook
- Referral
- Community

Success Metric:

```text
Sign-up Rate
```

---

## Stage 2 - Activation

Definition:

Người dùng:

```text
Upload Resume

AND

Generate Career Roadmap
```

trong 7 ngày đầu.

Target:

```text
>60%
```

---

## Stage 3 - Engagement

Definition:

Hoàn thành ít nhất:

```text
3 Career Actions / Month
```

Ví dụ:

- Resume Analysis
- Interview Session
- Salary Report

---

## Stage 4 - Monetization

Definition:

Người dùng chuyển từ:

```text
Free
↓
Premium
```

---

## Stage 5 - Retention

Definition:

Người dùng hoạt động liên tục trên:

```text
90 ngày
```

---

## Stage 6 - Advocacy

Definition:

Người dùng giới thiệu người khác.

---

# 7. Revenue Architecture

## Revenue Layer 1

### Premium Subscription

Price:

```text
149.000 VNĐ/tháng
```

Core Value:

- Interview Coach
- Salary Intelligence
- Career Analytics

---

## Revenue Layer 2

### Professional Subscription

Price:

```text
299.000 VNĐ/tháng
```

Core Value:

- Leadership Intelligence
- Executive Reports
- Promotion Intelligence
- Advanced Forecast

---

## Revenue Layer 3

### Certification Affiliate

Partners:

- Microsoft Learn
- Coursera
- Udemy
- AWS Skill Builder
- Google Career Certificates

---

## Revenue Layer 4

### Career Consulting

Services:

- Resume Review
- Promotion Coaching
- Career Transition Planning

Activation Trigger:

```text
1,000 Paying Users
```

---

## Revenue Layer 5

### Talent Intelligence

Products:

- Talent Benchmarking
- Industry Insights
- Enterprise Benchmarking

Activation Trigger:

```text
5,000 Paying Users
```

---

# 8. Partner Ecosystem

## Education Providers

- Microsoft Learn
- Coursera
- Udemy
- DataCamp
- Pluralsight

---

## Certification Providers

- Microsoft
- AWS
- Google
- Cisco
- PMI
- ISACA

---

## Community Ecosystem

- LinkedIn Communities
- Microsoft Tech Community
- Local Tech Communities

---

# 9. AI Operating Model

## Mandatory AI Gateway

All requests:

```text
Application
↓
Prompt Gateway
↓
Model Router
↓
AI Provider
```

---

## AI Responsibilities

### GPT-5

- Career Advisor
- Interview Coach

### Claude

- Career Reports
- Portfolio Content

### Gemini

- Salary Intelligence
- Learning Intelligence

### Ollama

- Classification
- Tagging

---

# 10. Organization Architecture

## 2027

```text
Founder

Architect

Fullstack Developer

QA
```

---

## 2028

```text
+ Growth Lead

+ AI Engineer

+ Data Analyst
```

---

## 2029

```text
+ Enterprise Team

+ Partner Team

+ Customer Success Team
```

---

# 11. Business Metrics Framework

## North Star Metric

```text
Monthly Career Growth Sessions
```

Definition:

Ít nhất một:

- Resume Analysis
- Interview Session
- Salary Report
- Roadmap Session

---

## Revenue Metrics

- MRR
- ARR
- ARPU
- LTV
- CAC

---

## Product Metrics

- Interview Sessions
- Salary Reports
- Learning Recommendations
- Career Roadmaps

---

## Outcome Metrics

- Salary Growth
- Promotion
- Certification Achievement
- Interview Success

---

# 12. Strategic Principles

## Principle 1

Mỗi Capability phải hỗ trợ:

```text
Retention

OR

Revenue

OR

Career Outcomes
```

---

## Principle 2

Không có Capability nào tồn tại nếu thiếu:

- KPI
- Business Case
- Owner

---

## Principle 3

Mọi Capability đều phải đóng góp vào:

```text
Monthly Career Growth Sessions
```

---

# 13. Enterprise Expansion

## Activation Trigger

```text
10,000 Paying Users
```

---

## Enterprise Domains

- Organizations
- Departments
- Teams
- Employees
- Competencies
- Skill Matrix
- Career Programs

---

## Enterprise Products

- Workforce Analytics
- Leadership Analytics
- Succession Planning
- Organizational Career Intelligence

---

# 14. Business Risks

## Product Risk

Low Career Outcome Impact

Mitigation:

```text
Measure Outcomes
```

---

## Growth Risk

Low Retention

Mitigation:

```text
Interview Coach
Career Analytics
Referral Program
```

---

## Financial Risk

High AI Cost

Mitigation:

```text
Prompt Optimization
Model Routing
Cost Monitoring
```

---

# 15. Success Criteria

CareerOS Business Architecture được xem là thành công khi:

```text
10,000 Paying Users

MRR > 1 Billion VNĐ/tháng
```

và được nhận diện là:

```text
Personal Career Operating System
```

không phải:

```text
CV Builder

Job Board

Learning Platform
```

---

# Status

```text
09_Business_Architecture_v1.1

Enterprise Ready

Locked
```