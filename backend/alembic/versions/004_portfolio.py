"""004_portfolio: Create portfolios table.

Revision ID: 004_portfolio
Revises: 003_resume
Create Date: 2026-12-09 08:03:00+00:00
"""

from collections.abc import Sequence

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision: str = "004_portfolio"
down_revision: str | Sequence[str] | None = "003_resume"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "portfolios",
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
        sa.Column("template", sa.String(length=32), nullable=False),
        sa.Column("slug", sa.String(length=120), nullable=False, unique=True),
        sa.Column("portfolio_url", sa.String(length=500), nullable=False),
        sa.Column("pdf_url", sa.String(length=500), nullable=True),
        sa.Column("qr_url", sa.String(length=500), nullable=True),
        sa.Column("content", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column(
            "is_published",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("true"),
        ),
        sa.Column("model_used", sa.String(length=64), nullable=False),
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
    op.create_index("idx_portfolios_slug", "portfolios", ["slug"], unique=True)
    op.create_index("idx_portfolios_user_id", "portfolios", ["user_id"])


def downgrade() -> None:
    op.drop_index("idx_portfolios_user_id", table_name="portfolios")
    op.drop_index("idx_portfolios_slug", table_name="portfolios")
    op.drop_table("portfolios")
