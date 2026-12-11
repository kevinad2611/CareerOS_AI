"""008_profile_avatar: Add avatar_url and avatar_object_key to user_profiles.

Revision ID: 008_profile_avatar
Revises: 007_audit
Create Date: 2026-12-10 07:36:00+00:00
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "008_profile_avatar"
down_revision: str | Sequence[str] | None = "007_audit"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "user_profiles",
        sa.Column("avatar_url", sa.String(length=500), nullable=True),
    )
    op.add_column(
        "user_profiles",
        sa.Column("avatar_object_key", sa.String(length=500), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("user_profiles", "avatar_object_key")
    op.drop_column("user_profiles", "avatar_url")
