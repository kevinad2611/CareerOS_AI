"""011_tiers_portfolio_analytics: Add 3-tier billing, billable AI logs, and Portfolio Pro analytics.

Revision ID: 011_tiers_portfolio_analytics
Revises: 010_portfolio_language
Create Date: 2026-12-11 09:15:00+00:00
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "011_tiers_portfolio_analytics"
down_revision: str | Sequence[str] | None = "010_portfolio_language"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # 1. Subscriptions: explicit 3-tier column (`free` | `job_hunt_pass` | `monthly_premium`)
    op.add_column(
        "subscriptions",
        sa.Column(
            "billing_tier",
            sa.String(length=32),
            nullable=False,
            server_default=sa.text("'free'"),
        ),
    )
    op.execute(
        sa.text(
            """
            UPDATE subscriptions
            SET billing_tier = CASE
                WHEN plan = 'premium' THEN 'monthly_premium'
                ELSE 'free'
            END
            """
        )
    )
    op.create_check_constraint(
        "ck_subscriptions_billing_tier",
        "subscriptions",
        "billing_tier IN ('free', 'job_hunt_pass', 'monthly_premium')",
    )

    # 2. AI Usage Logs: billable flag so internal repair/paired steps do not double-charge quota
    op.add_column(
        "ai_usage_logs",
        sa.Column(
            "billable",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("true"),
        ),
    )
    op.create_index(
        "idx_ai_usage_user_month_billable",
        "ai_usage_logs",
        ["user_id", "billing_month", "status", "billable"],
    )

    # 3. Portfolios: Custom Domain + real View & QR Scan analytics for Monthly Premium
    op.add_column(
        "portfolios",
        sa.Column("custom_domain", sa.String(length=255), nullable=True),
    )
    op.add_column(
        "portfolios",
        sa.Column(
            "view_count",
            sa.Integer(),
            nullable=False,
            server_default=sa.text("0"),
        ),
    )
    op.add_column(
        "portfolios",
        sa.Column(
            "qr_scan_count",
            sa.Integer(),
            nullable=False,
            server_default=sa.text("0"),
        ),
    )
    op.add_column(
        "portfolios",
        sa.Column("last_viewed_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index(
        "uq_portfolios_custom_domain",
        "portfolios",
        ["custom_domain"],
        unique=True,
        postgresql_where=sa.text("custom_domain IS NOT NULL AND deleted_at IS NULL"),
    )


def downgrade() -> None:
    op.drop_index("uq_portfolios_custom_domain", table_name="portfolios")
    op.drop_column("portfolios", "last_viewed_at")
    op.drop_column("portfolios", "qr_scan_count")
    op.drop_column("portfolios", "view_count")
    op.drop_column("portfolios", "custom_domain")

    op.drop_index("idx_ai_usage_user_month_billable", table_name="ai_usage_logs")
    op.drop_column("ai_usage_logs", "billable")

    op.drop_constraint("ck_subscriptions_billing_tier", "subscriptions", type_="check")
    op.drop_column("subscriptions", "billing_tier")
