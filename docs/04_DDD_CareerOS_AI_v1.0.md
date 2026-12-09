Database Design Document
Database
PostgreSQL 16

Standards
UUID Primary Key
JSONB
UTC Timestamp
Audit Fields
Tables
users
id UUID PK
email UNIQUE
password_hash
email_verified
created_at
updated_at
user_profiles
user_id FK
title
location
bio
linkedin_url
github_url
experiences
user_id FK
company
position
start_date
end_date
skills
id UUID
name
resumes
user_id FK
file_url
resume_analysis
resume_id FK
ats_score
summary
recommendations JSONB
career_roadmaps
user_id
current_role
target_role
roadmap JSONB
skill_gaps
user_id
missing_skills JSONB
portfolios
user_id
portfolio_url
pdf_url
qr_url
subscriptions
user_id
plan
status
started_at
expires_at
payments
user_id
gateway
amount
status
transaction_id
ai_usage_logs
user_id
model
tokens
cost
feature
audit_logs
user_id
action
created_at
Migration Order
001_users

002_profiles

003_resume

004_portfolio

005_career

006_subscription

007_audit