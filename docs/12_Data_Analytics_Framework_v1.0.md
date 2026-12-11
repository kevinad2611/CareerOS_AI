# 12_Data_Analytics_Framework
## CareerOS AI Enterprise Data Analytics Framework

Version: 1.0
Status: Enterprise Ready

References:
- 07_PRD_Growth_v2.1_Enterprise_Ready
- 08_Product_Roadmap_2027_2029_v1.1
- 09_Business_Architecture_v1.1
- 10_Domain_Model_v1.0
- 11_AI_Blueprint_v1.0

# 1. PURPOSE
Business Event -> Tracking -> Metrics -> KPIs -> Decisions

# 2. ANALYTICS PHILOSOPHY
- Measure Career Outcomes before vanity metrics
- Support Product, Growth, Revenue and Career Success
- Collect only data with a defined purpose

# 3. NORTH STAR FRAMEWORK
North Star Metric: Monthly Career Growth Sessions
Includes: Resume Analysis, Career Roadmap, Interview Session, Salary Report, Learning Plan, Career Analytics Session.

# 4. EVENT TAXONOMY
User Lifecycle:
- UserRegistered
- UserVerified
- ProfileStarted
- ProfileCompleted
- UserLoggedIn

Resume:
- ResumeUploaded
- ResumeParsed
- ResumeAnalyzed
- ATSScoreGenerated

Career:
- CareerGoalCreated
- RoadmapGenerated
- SkillGapGenerated
- CertificationRecommended

Interview:
- InterviewStarted
- InterviewQuestionGenerated
- InterviewAnswerSubmitted
- InterviewCompleted
- InterviewEvaluated

Salary:
- SalaryBenchmarkGenerated
- SalaryReportViewed
- SkillROIViewed
- PromotionForecastGenerated

Learning:
- LearningPlanGenerated
- CertificationViewed
- CourseClicked
- AffiliateRedirected

Analytics:
- CareerHealthCalculated
- CareerSuccessCalculated
- CareerDashboardViewed
- CareerAlertViewed

Subscription:
- SubscriptionStarted
- SubscriptionRenewed
- SubscriptionCancelled
- PaymentSucceeded
- PaymentFailed

Referral:
- ReferralCreated
- ReferralAccepted
- ReferralRewardIssued

AI:
- PromptExecuted
- ResponseGenerated
- ResponseValidated
- CostRecorded

# 5. TRACKING PLAN
Standard Event Structure:
{event_name,user_id,session_id,timestamp,context,metadata}

# 6. KPI CATALOG
Acquisition: Signup Rate, CPA
Activation: Resume Upload + Roadmap within 7 days (>60%)
Engagement: MAU, Monthly Career Growth Sessions
Monetization: Premium Conversion, MRR, ARPU
Retention: 30-Day Retention, 90-Day Retention

# 7. METRIC DICTIONARY
Career Health Score (daily operational metric)
Career Success Score (quarterly outcome metric)

# 8. DATA MODEL
Fact Tables:
- fact_user_activity
- fact_interviews
- fact_salary_reports
- fact_subscriptions
- fact_ai_usage
- fact_career_progress

Dimension Tables:
- dim_user
- dim_plan
- dim_skill
- dim_role
- dim_certification
- dim_provider
- dim_date

# 9. DATA WAREHOUSE ARCHITECTURE
Source -> Staging -> Analytics -> Consumption

# 10. PRODUCT ANALYTICS
Resume, Interview, Salary, Career Analytics usage metrics

# 11. BUSINESS ANALYTICS
MRR, ARR, ARPU, LTV, CAC, Growth, Retention

# 12. AI ANALYTICS
Usage, Quality, Cost metrics

# 13. CAREER OUTCOME ANALYTICS
Salary Growth, Promotion, Certification Achievement, Interview Success

# 14. COHORT ANALYSIS
Registration, Subscription and Feature cohorts

# 15. REVENUE ANALYTICS
Subscription, Affiliate and Consulting Revenue

# 16. EXPERIMENT ANALYTICS
Hypothesis -> Experiment -> Measurement -> Decision

# 17. DASHBOARD STANDARDS
Executive, Product and AI Dashboards

# 18. DATA GOVERNANCE
Ownership, Quality Rules and Retention Policies

# 19. ALIGNMENT MATRIX
Business Capability Map -> KPI Mapping
Domain Events -> Analytics Events
AI Blueprint -> Usage, Quality and Cost Metrics

# 20. SUCCESS CRITERIA
Every capability has KPIs, every domain event is tracked, and North Star Metric is automated.

Status: 12_Data_Analytics_Framework_v1.0 Enterprise Ready Locked
