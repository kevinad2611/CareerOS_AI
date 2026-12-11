"""009_career_taxonomy: Add 3-level career industry taxonomy columns to user_profiles.

Revision ID: 009_career_taxonomy
Revises: 008_profile_avatar
Create Date: 2026-12-10 08:20:00+00:00
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "009_career_taxonomy"
down_revision: str | Sequence[str] | None = "008_profile_avatar"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "user_profiles",
        sa.Column("industry_group_code", sa.String(length=64), nullable=True),
    )
    op.add_column(
        "user_profiles",
        sa.Column("industry_sector_code", sa.String(length=64), nullable=True),
    )
    op.add_column(
        "user_profiles",
        sa.Column("specialization_code", sa.String(length=64), nullable=True),
    )
    op.create_index(
        "idx_user_profiles_taxonomy",
        "user_profiles",
        ["industry_group_code", "industry_sector_code", "specialization_code"],
        postgresql_where=sa.text("specialization_code IS NOT NULL"),
    )


def downgrade() -> None:
    op.drop_index("idx_user_profiles_taxonomy", table_name="user_profiles")
    op.drop_column("user_profiles", "specialization_code")
    op.drop_column("user_profiles", "industry_sector_code")
    op.drop_column("user_profiles", "industry_group_code")
