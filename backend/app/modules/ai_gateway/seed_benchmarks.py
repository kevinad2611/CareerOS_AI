import asyncio
from typing import Any

from app.modules.ai_gateway.embeddings import RoleBenchmarkStore

ROLE_BENCHMARKS: list[dict[str, Any]] = [
    # --- Group 1: Technology & Data (tech-data) ---
    {
        "user_class": "it_support",
        "industry_group_code": "tech-data",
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
        "user_class": "data_analyst",
        "industry_group_code": "tech-data",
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
        "industry_group_code": "tech-data",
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
        "industry_group_code": "tech-data",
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
    # --- Group 2: Business, Marketing & Supply Chain ---
    {
        "user_class": "it_manager",
        "industry_group_code": "business-marketing-supply-chain",
        "target_role": "Digital Marketing / Growth Manager",
        "core_skills": [
            "Performance Marketing (Meta/Google Ads)",
            "Technical & Content SEO",
            "GA4 & Attribution Modeling",
            "CRM & Funnel Optimization",
            "Omnichannel E-commerce Strategy",
            "Budget Allocation & ROAS",
        ],
        "certifications": [
            "Google Analytics Certification",
            "HubSpot Digital Marketing",
            "Meta Certified Digital Marketing Associate",
        ],
    },
    {
        "user_class": "it_manager",
        "industry_group_code": "business-marketing-supply-chain",
        "target_role": "Supply Chain & Logistics Manager",
        "core_skills": [
            "Demand Planning & Forecasting",
            "Warehouse Management Systems (WMS)",
            "Import/Export & Incoterms",
            "Inventory Optimization",
            "ERP (SAP/Oracle SCM)",
            "Supplier SLA Negotiation",
        ],
        "certifications": [
            "APICS CSCP (Certified Supply Chain Professional)",
            "Lean Six Sigma Green Belt",
            "CIPS Level 4 Diploma",
        ],
    },
    # --- Group 3: Engineering, Manufacturing & Construction ---
    {
        "user_class": "ot_engineer",
        "industry_group_code": "engineering-manufacturing-construction",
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
        "user_class": "engineer",
        "industry_group_code": "engineering-manufacturing-construction",
        "target_role": "Construction / Plant Project Manager",
        "core_skills": [
            "BIM / AutoCAD & Primavera P6",
            "EPC Schedule & Cost Control",
            "HSE & ISO 9001/14001 Compliance",
            "QA/QC Site Inspection",
            "Lean Manufacturing & TPM",
            "Contractor & Risk Management",
        ],
        "certifications": [
            "PMP (Project Management Professional)",
            "ISO 9001 Lead Auditor",
            "NEBOSH International General Certificate",
        ],
    },
    # --- Group 4: Healthcare, Education & Services ---
    {
        "user_class": "it_manager",
        "industry_group_code": "health-education-services",
        "target_role": "Healthcare / Education / Hospitality Operations Manager",
        "core_skills": [
            "Service Quality & SOP Governance",
            "Regulatory & Legal Compliance",
            "Digital Transformation (HIS/LMS/PMS)",
            "Customer Experience & Retention",
            "P&L Budgeting & Staffing",
            "Cross-Functional Leadership",
        ],
        "certifications": [
            "ISO 9001 Quality Management",
            "SHRM-CP / CIPD",
            "PMP (Project Management Professional)",
        ],
    },
]


async def seed_qdrant_benchmarks() -> int:
    store = RoleBenchmarkStore()
    return await store.upsert_benchmarks(ROLE_BENCHMARKS)


if __name__ == "__main__":
    count = asyncio.run(seed_qdrant_benchmarks())
    print(f"Seeded {count} role benchmarks into Qdrant.")
