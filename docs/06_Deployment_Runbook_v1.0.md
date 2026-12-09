Deployment Runbook
Version
1.0

Environments
DEV
Local Docker

UAT
Hetzner VPS

PROD
Cloudflare Hetzner PostgreSQL Redis Qdrant Cloudflare R2

CI/CD
Developer

↓

Pull Request

↓

Code Review

↓

Main Branch

↓

GitHub Actions

↓

Deploy

Release Process
Feature Branch

→ PR

→ Review

→ Merge

→ Deploy

Backup
Database
Daily Backup

Retention:

7 Days

Storage
Cloudflare R2 Versioning

Monitoring
Sentry
Grafana
Prometheus
Rollback
Application
Rollback Docker Image

Database
Rollback Alembic Migration

Incident Levels
P1
System Down

P2
Major Feature Failure

P3
Minor Feature Failure

Disaster Recovery
RPO

24 Hours

RTO

4 Hours