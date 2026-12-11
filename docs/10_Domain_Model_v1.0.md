# 10_Domain_Model
## CareerOS AI Domain Model Enterprise Edition
### Domain-Driven Design (DDD)
### Strategic Design + Tactical Design

**Document:** 10_Domain_Model.md
**Version:** 1.0
**Status:** Enterprise Ready

## References
- 01_SRS_CareerOS_AI_v1.0
- 02_SAD_CareerOS_AI_v1.1
- 07_PRD_Growth_v2.1_Enterprise_Ready
- 08_Product_Roadmap_2027_2029_v1.1
- 09_Business_Architecture_v1.1

---

# 1. Purpose

Business Capability → Domain → Bounded Context → Aggregate → Entity → API → AI Agent

Nguyên tắc: Business First.

---

# 2. Domain Strategy

## Core Domains
- Career Intelligence
- Salary Intelligence
- Interview Intelligence

## Supporting Domains
- User
- Subscription
- Analytics

## Generic Domains
- Notification
- Storage

---

# 3. Bounded Context Map

User Context
→ Career Context
→ Interview Context
→ Career Analytics Context
→ Salary Intelligence Context
→ Subscription Context

LinkedIn Import Context
→ Learning Recommendation Context

Platform Context hỗ trợ toàn bộ hệ thống.

---

# 4. User Context

## Aggregate Root
User

## Entities
- User
- Profile
- Experience
- Certification

## Domain Events
- UserRegistered
- ProfileCompleted
- CertificationAdded

---

# 5. Career Context

## Aggregate Root
CareerProfile

## Entities
- Resume
- CareerGoal
- SkillGap
- Roadmap

## Domain Events
- ResumeAnalyzed
- RoadmapGenerated
- SkillGapCalculated
- CareerGoalCreated

---

# 6. Interview Context

## Aggregate Root
InterviewSession

## Entities
- Question
- Answer
- Evaluation

## Domain Events
- InterviewStarted
- InterviewCompleted
- InterviewEvaluated

---

# 7. Salary Intelligence Context

## Aggregate Root
SalaryReport

## Entities
- Benchmark
- SkillROI
- PromotionForecast

## Domain Events
- SalaryReportGenerated
- SkillROIUpdated
- PromotionForecastGenerated

---

# 8. Learning Recommendation Context

## Aggregate Root
LearningPlan

## Entities
- Course
- Certification
- Provider

## Domain Events
- LearningPlanGenerated
- CourseRecommended
- CertificationRecommended

---

# 9. Career Analytics Context

## Aggregate Root
CareerHealth

## Entities
- HealthScore
- SuccessScore
- Progress

## Domain Events
- HealthScoreCalculated
- SuccessScoreCalculated
- CareerProgressUpdated

---

# 10. LinkedIn Import Context

## Aggregate Root
LinkedInProfile

## Domain Events
- LinkedInImported
- LinkedInValidated

---

# 11. Referral Context

## Aggregate Root
ReferralAccount

## Domain Events
- ReferralCreated
- ReferralConverted
- RewardIssued

---

# 12. Subscription Context

## Aggregate Root
Subscription

## Children
- Payment
- Plan
- Usage

## Domain Events
- SubscriptionStarted
- SubscriptionRenewed
- SubscriptionExpired

---

# 13. AI Context

## Aggregate Root
AIRequest

## Domain Events
- PromptExecuted
- ResponseValidated
- CostRecorded

---

# 14. Platform Context

Subdomains:
- Authentication
- Authorization
- Notifications
- Monitoring
- Audit
- Storage

---

# 15. Value Objects

- Money
- SalaryRange
- SkillRating
- CareerScore

---

# 16. Context Relationships

User → Career
Career → Interview
Career → Salary Intelligence
Career → Learning Recommendation
Career → Career Analytics
Subscription → AI Usage Limits
AI Context phục vụ toàn bộ Context.

---

# 17. Domain Priority

Tier 1:
- User
- Career
- Subscription

Tier 2:
- Interview
- Salary
- Learning
- Analytics

Tier 3:
- Referral
- Talent Intelligence
- Enterprise

---

# 18. Enterprise Domains (2029+)

- Organization
- Team
- Employee
- Competency
- Skill Matrix
- Career Program

Activation Trigger: 10,000 Paying Users.

---

# 19. Success Criteria

- Every Business Capability has a corresponding Domain.
- Every Domain has an Aggregate Root.
- Domain model remains independent from database design.
- Supports future AI Agents and microservice extraction.

---

# Status

10_Domain_Model_v1.0
Enterprise Ready
Locked
