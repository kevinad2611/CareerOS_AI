"""012_growth_v21_platform: Growth v2.1 Enterprise-Ready tables (Releases 2.0-2.5).

Revision ID: 012_growth_v21_platform
Revises: 011_tiers_portfolio_analytics
Create Date: 2026-12-11 12:35:00+00:00
"""

from collections.abc import Sequence

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision: str = "012_growth_v21_platform"
down_revision: str | Sequence[str] | None = "011_tiers_portfolio_analytics"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # 1. Subscriptions: extend billing_tier with `professional` + bonus_ai_credits from referrals
    op.drop_constraint("ck_subscriptions_billing_tier", "subscriptions", type_="check")
    op.create_check_constraint(
        "ck_subscriptions_billing_tier",
        "subscriptions",
        "billing_tier IN ('free', 'job_hunt_pass', 'monthly_premium', 'professional')",
    )
    op.add_column(
        "subscriptions",
        sa.Column(
            "bonus_ai_credits",
            sa.Integer(),
            nullable=False,
            server_default=sa.text("0"),
        ),
    )

    # 2. Interview Coach (Release 2.0)
    op.create_table(
        "interview_sessions",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("target_role", sa.String(length=160), nullable=False),
        sa.Column("interview_type", sa.String(length=32), nullable=False),
        sa.Column(
            "difficulty", sa.String(length=24), nullable=False, server_default=sa.text("'mid'")
        ),
        sa.Column("language", sa.String(length=8), nullable=False, server_default=sa.text("'vi'")),
        sa.Column(
            "status", sa.String(length=24), nullable=False, server_default=sa.text("'in_progress'")
        ),
        sa.Column("overall_score", sa.SmallInteger(), nullable=True),
        sa.Column("improvement_plan", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column(
            "model_used", sa.String(length=64), nullable=False, server_default=sa.text("'gpt-5'")
        ),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index(
        "idx_interview_sessions_user_created", "interview_sessions", ["user_id", "created_at"]
    )

    op.create_table(
        "interview_questions",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "session_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("interview_sessions.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("order_index", sa.SmallInteger(), nullable=False),
        sa.Column("category", sa.String(length=64), nullable=False),
        sa.Column("question_text", sa.Text(), nullable=False),
        sa.Column("expected_competency", sa.String(length=160), nullable=False),
        sa.Column("sample_outline", sa.Text(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index(
        "idx_interview_questions_session", "interview_questions", ["session_id", "order_index"]
    )

    op.create_table(
        "interview_answers",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "session_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("interview_sessions.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "question_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("interview_questions.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("answer_text", sa.Text(), nullable=False),
        sa.Column(
            "input_mode", sa.String(length=16), nullable=False, server_default=sa.text("'text'")
        ),
        sa.Column("score", sa.SmallInteger(), nullable=False),
        sa.Column("rubric_scores", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("strengths", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("improvements", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("ideal_answer", sa.Text(), nullable=False),
        sa.Column(
            "model_used", sa.String(length=64), nullable=False, server_default=sa.text("'claude'")
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index("idx_interview_answers_session", "interview_answers", ["session_id"])

    # 3. Salary Intelligence (Release 2.1)
    op.create_table(
        "salary_reports",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("role_title", sa.String(length=160), nullable=False),
        sa.Column("seniority_level", sa.String(length=32), nullable=False),
        sa.Column("location", sa.String(length=120), nullable=False),
        sa.Column("language", sa.String(length=8), nullable=False, server_default=sa.text("'vi'")),
        sa.Column("currency", sa.String(length=8), nullable=False, server_default=sa.text("'VND'")),
        sa.Column("min_monthly", sa.Integer(), nullable=False),
        sa.Column("median_monthly", sa.Integer(), nullable=False),
        sa.Column("p75_monthly", sa.Integer(), nullable=False),
        sa.Column("max_monthly", sa.Integer(), nullable=False),
        sa.Column("market_summary", sa.Text(), nullable=False),
        sa.Column("promotion_forecast", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("compensation_trends", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("negotiation_tips", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column(
            "model_used", sa.String(length=64), nullable=False, server_default=sa.text("'gemini'")
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index("idx_salary_reports_user_created", "salary_reports", ["user_id", "created_at"])

    op.create_table(
        "skill_roi_items",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "report_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("salary_reports.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("skill_name", sa.String(length=120), nullable=False),
        sa.Column("estimated_uplift_pct", sa.SmallInteger(), nullable=False),
        sa.Column("estimated_uplift_monthly", sa.Integer(), nullable=False),
        sa.Column("learning_months", sa.SmallInteger(), nullable=False),
        sa.Column("demand_score", sa.SmallInteger(), nullable=False),
        sa.Column("rationale", sa.Text(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index("idx_skill_roi_report", "skill_roi_items", ["report_id"])

    # 4. AI Cover Letter (Release 2.2)
    op.create_table(
        "cover_letters",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "resume_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("resumes.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("company_name", sa.String(length=160), nullable=False),
        sa.Column("job_title", sa.String(length=160), nullable=False),
        sa.Column(
            "tone", sa.String(length=32), nullable=False, server_default=sa.text("'professional'")
        ),
        sa.Column("language", sa.String(length=8), nullable=False, server_default=sa.text("'vi'")),
        sa.Column("subject_line", sa.String(length=220), nullable=False),
        sa.Column("content_markdown", sa.Text(), nullable=False),
        sa.Column("key_highlights", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column(
            "model_used", sa.String(length=64), nullable=False, server_default=sa.text("'claude'")
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index("idx_cover_letters_user_created", "cover_letters", ["user_id", "created_at"])

    # 5. LinkedIn Profile Import (Release 2.3)
    op.create_table(
        "linkedin_imports",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("source_type", sa.String(length=24), nullable=False),
        sa.Column("linkedin_url", sa.String(length=500), nullable=True),
        sa.Column("raw_char_count", sa.Integer(), nullable=False, server_default=sa.text("0")),
        sa.Column("normalized_data", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("diff_summary", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column(
            "status", sa.String(length=24), nullable=False, server_default=sa.text("'pending_sync'")
        ),
        sa.Column("synced_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index(
        "idx_linkedin_imports_user_created", "linkedin_imports", ["user_id", "created_at"]
    )

    # 6. Career Analytics & Goals & Events (Release 2.4)
    op.create_table(
        "career_health_scores",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("health_score", sa.SmallInteger(), nullable=False),
        sa.Column("success_score", sa.SmallInteger(), nullable=False),
        sa.Column("health_breakdown", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("success_breakdown", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index(
        "idx_career_health_user_created", "career_health_scores", ["user_id", "created_at"]
    )

    op.create_table(
        "career_goals",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("category", sa.String(length=32), nullable=False),
        sa.Column("target_metric", sa.String(length=120), nullable=True),
        sa.Column("target_date", sa.Date(), nullable=True),
        sa.Column("progress_pct", sa.SmallInteger(), nullable=False, server_default=sa.text("0")),
        sa.Column(
            "status", sa.String(length=24), nullable=False, server_default=sa.text("'active'")
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index("idx_career_goals_user_status", "career_goals", ["user_id", "status"])

    op.create_table(
        "analytics_events",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("event_name", sa.String(length=64), nullable=False),
        sa.Column("session_id", sa.String(length=64), nullable=True),
        sa.Column(
            "context", sa.String(length=64), nullable=False, server_default=sa.text("'platform'")
        ),
        sa.Column(
            "event_metadata",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'{}'::jsonb"),
        ),
        sa.Column("event_month", sa.String(length=7), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index(
        "idx_analytics_events_user_month", "analytics_events", ["user_id", "event_month"]
    )
    op.create_index(
        "idx_analytics_events_name_created", "analytics_events", ["event_name", "created_at"]
    )

    # 7. Learning Recommendation Engine (Release 2.4)
    op.create_table(
        "learning_plans",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("target_role", sa.String(length=160), nullable=False),
        sa.Column("language", sa.String(length=8), nullable=False, server_default=sa.text("'vi'")),
        sa.Column("summary", sa.Text(), nullable=False),
        sa.Column(
            "model_used", sa.String(length=64), nullable=False, server_default=sa.text("'gemini'")
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index("idx_learning_plans_user_created", "learning_plans", ["user_id", "created_at"])

    op.create_table(
        "learning_items",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "plan_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("learning_plans.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("item_type", sa.String(length=24), nullable=False),
        sa.Column("title", sa.String(length=220), nullable=False),
        sa.Column("provider", sa.String(length=80), nullable=False),
        sa.Column("target_skill", sa.String(length=120), nullable=False),
        sa.Column("difficulty", sa.String(length=24), nullable=False),
        sa.Column("estimated_hours", sa.SmallInteger(), nullable=False),
        sa.Column("url", sa.String(length=500), nullable=False),
        sa.Column("rationale", sa.Text(), nullable=False),
        sa.Column("status", sa.String(length=24), nullable=False, server_default=sa.text("'todo'")),
        sa.Column("click_count", sa.Integer(), nullable=False, server_default=sa.text("0")),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index("idx_learning_items_plan", "learning_items", ["plan_id"])

    # 8. Referral Program (Release 2.5)
    op.create_table(
        "referral_accounts",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            unique=True,
            nullable=False,
        ),
        sa.Column("referral_code", sa.String(length=32), unique=True, nullable=False),
        sa.Column("total_referrals", sa.Integer(), nullable=False, server_default=sa.text("0")),
        sa.Column(
            "total_premium_days_earned", sa.Integer(), nullable=False, server_default=sa.text("0")
        ),
        sa.Column(
            "total_bonus_credits_earned", sa.Integer(), nullable=False, server_default=sa.text("0")
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index(
        "idx_referral_accounts_code", "referral_accounts", ["referral_code"], unique=True
    )

    op.create_table(
        "referrals",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "referrer_user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "referee_user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            unique=True,
            nullable=False,
        ),
        sa.Column("referral_code", sa.String(length=32), nullable=False),
        sa.Column(
            "status", sa.String(length=24), nullable=False, server_default=sa.text("'rewarded'")
        ),
        sa.Column(
            "referrer_premium_days", sa.Integer(), nullable=False, server_default=sa.text("7")
        ),
        sa.Column(
            "referrer_bonus_credits", sa.Integer(), nullable=False, server_default=sa.text("5")
        ),
        sa.Column(
            "referee_bonus_credits", sa.Integer(), nullable=False, server_default=sa.text("3")
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index("idx_referrals_referrer", "referrals", ["referrer_user_id", "created_at"])


def downgrade() -> None:
    op.drop_table("referrals")
    op.drop_table("referral_accounts")
    op.drop_table("learning_items")
    op.drop_table("learning_plans")
    op.drop_table("analytics_events")
    op.drop_table("career_goals")
    op.drop_table("career_health_scores")
    op.drop_table("linkedin_imports")
    op.drop_table("cover_letters")
    op.drop_table("skill_roi_items")
    op.drop_table("salary_reports")
    op.drop_table("interview_answers")
    op.drop_table("interview_questions")
    op.drop_table("interview_sessions")

    op.drop_column("subscriptions", "bonus_ai_credits")
    op.drop_constraint("ck_subscriptions_billing_tier", "subscriptions", type_="check")
    op.execute(
        sa.text(
            "UPDATE subscriptions SET billing_tier = 'monthly_premium' "
            "WHERE billing_tier = 'professional'"
        )
    )
    op.create_check_constraint(
        "ck_subscriptions_billing_tier",
        "subscriptions",
        "billing_tier IN ('free', 'job_hunt_pass', 'monthly_premium')",
    )
