"""010_portfolio_language: Separate VI and EN portfolios per user.

Revision ID: 010_portfolio_language
Revises: 009_career_taxonomy
Create Date: 2026-12-10 09:22:00+00:00
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "010_portfolio_language"
down_revision: str | Sequence[str] | None = "009_career_taxonomy"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "portfolios",
        sa.Column(
            "language",
            sa.String(length=8),
            nullable=False,
            server_default=sa.text("'vi'"),
        ),
    )

    # Backfill language from JSONB content->>'language' where valid
    op.execute(
        sa.text(
            """
            UPDATE portfolios
            SET language = CASE
                WHEN content->>'language' IN ('vi', 'en') THEN content->>'language'
                ELSE 'vi'
            END
            """
        )
    )

    # Soft-delete older duplicate active rows for the same (user_id, language) before indexing
    op.execute(
        sa.text(
            """
            WITH ranked AS (
                SELECT
                    id,
                    ROW_NUMBER() OVER (
                        PARTITION BY user_id, language
                        ORDER BY updated_at DESC, created_at DESC
                    ) AS rn
                FROM portfolios
                WHERE deleted_at IS NULL
            )
            UPDATE portfolios
            SET deleted_at = NOW()
            WHERE id IN (SELECT id FROM ranked WHERE rn > 1)
            """
        )
    )

    op.create_check_constraint(
        "ck_portfolios_language",
        "portfolios",
        "language IN ('vi', 'en')",
    )

    op.create_index(
        "uq_portfolios_user_language",
        "portfolios",
        ["user_id", "language"],
        unique=True,
        postgresql_where=sa.text("deleted_at IS NULL"),
    )


def downgrade() -> None:
    op.drop_index("uq_portfolios_user_language", table_name="portfolios")
    op.drop_constraint("ck_portfolios_language", "portfolios", type_="check")
    op.drop_column("portfolios", "language")
