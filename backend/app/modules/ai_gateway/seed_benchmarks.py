import asyncio
from typing import Any

from app.modules.ai_gateway.embeddings import RoleBenchmarkStore

ROLE_BENCHMARKS: list[dict[str, Any]] = [
    {
        "user_class": "it_support",
        "target_role": "Cloud Security Engineer",
        "core_skills": [
            "Linux Hardening",
            "AWS IAM",
            "VPC Networking",
            "SIEM & Log Analysis",
            "Terraform",
            "Zero Trust",
            "Python Automation",
            "Incident Response",
        ],
        "certifications": [
            "CompTIA Security+",
            "AWS Certified Solutions Architect - Associate",
            "AWS Certified Security - Specialty",
        ],
    },
    {
        "user_class": "ot_engineer",
        "target_role": "OT/ICS Security Architect",
        "core_skills": [
            "SCADA & PLC Protocols",
            "Purdue Model Segmentation",
            "IEC 62443 Compliance",
            "Industrial Firewalling",
            "OT Asset Discovery",
            "IIoT Telemetry",
            "Risk Assessment",
        ],
        "certifications": [
            "ISA/IEC 62443 Cybersecurity Fundamentals",
            "GIAC GICSP",
            "CompTIA Network+",
        ],
    },
    {
        "user_class": "data_analyst",
        "target_role": "Senior Analytics Engineer",
        "core_skills": [
            "Advanced SQL",
            "dbt Modeling",
            "Python Pandas",
            "Dimensional Data Warehousing",
            "Power BI / Looker",
            "Data Quality Testing",
            "Airflow Orchestration",
        ],
        "certifications": [
            "Microsoft PL-300 Power BI Data Analyst",
            "dbt Analytics Engineering Certification",
            "Google Cloud Professional Data Engineer",
        ],
    },
    {
        "user_class": "engineer",
        "target_role": "Staff Software / Platform Engineer",
        "core_skills": [
            "Distributed Systems Design",
            "TypeScript & Python Architecture",
            "PostgreSQL Query Tuning",
            "Docker & CI/CD Pipelines",
            "Observability (Prometheus/Grafana)",
            "API Security & OWASP",
            "Technical Mentorship",
        ],
        "certifications": [
            "AWS Certified Solutions Architect - Professional",
            "Certified Kubernetes Application Developer (CKAD)",
        ],
    },
    {
        "user_class": "it_manager",
        "target_role": "Head of IT / Engineering Manager",
        "core_skills": [
            "IT Governance & COBIT/ITIL",
            "Cloud FinOps & Budgeting",
            "Engineering Delivery Metrics",
            "Vendor & SLA Management",
            "Security Compliance (ISO 27001)",
            "Team Scaling & Hiring",
            "Executive Stakeholder Communication",
        ],
        "certifications": [
            "PMP (Project Management Professional)",
            "ITIL 4 Managing Professional",
            "CISM (Certified Information Security Manager)",
        ],
    },
]


async def seed_qdrant_benchmarks() -> int:
    store = RoleBenchmarkStore()
    return await store.upsert_benchmarks(ROLE_BENCHMARKS)


if __name__ == "__main__":
    count = asyncio.run(seed_qdrant_benchmarks())
    print(f"Seeded {count} role benchmarks into Qdrant.")
