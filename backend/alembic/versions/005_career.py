"""005_career: Create career_roadmaps and skill_gaps tables.

Revision ID: 005_career
Revises: 004_portfolio
Create Date: 2026-12-09 08:04:00+00:00
"""

from collections.abc import Sequence

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision: str = "005_career"
down_revision: str | Sequence[str] | None = "004_portfolio"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "career_roadmaps",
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
        sa.Column("current_role", sa.String(length=120), nullable=False),
        sa.Column("target_role", sa.String(length=120), nullable=False),
        sa.Column(
            "duration_months",
            sa.SmallInteger(),
            nullable=False,
            server_default=sa.text("12"),
        ),
        sa.Column("roadmap", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column(
            "certification_suggestions",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'[]'::jsonb"),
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
    )
    op.create_index(
        "idx_career_roadmaps_user_created",
        "career_roadmaps",
        ["user_id", "created_at"],
    )

    op.create_table(
        "skill_gaps",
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
            "roadmap_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("career_roadmaps.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("current_role", sa.String(length=120), nullable=False),
        sa.Column("target_role", sa.String(length=120), nullable=False),
        sa.Column("readiness_score", sa.SmallInteger(), nullable=False),
        sa.Column(
            "matched_skills",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'[]'::jsonb"),
        ),
        sa.Column(
            "missing_skills",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'[]'::jsonb"),
        ),
        sa.Column(
            "certification_suggestions",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'[]'::jsonb"),
        ),
        sa.Column("model_used", sa.String(length=64), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.CheckConstraint(
            "readiness_score BETWEEN 0 AND 100",
            name="ck_skill_gaps_readiness_score",
        ),
    )
    op.create_index("idx_skill_gaps_user_created", "skill_gaps", ["user_id", "created_at"])


def downgrade() -> None:
    op.drop_index("idx_skill_gaps_user_created", table_name="skill_gaps")
    op.drop_table("skill_gaps")

    op.drop_index("idx_career_roadmaps_user_created", table_name="career_roadmaps")
    op.drop_table("career_roadmaps")
