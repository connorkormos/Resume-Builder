"""Reset profile field content for Slate while preserving field rows.

Revision ID: f18a7c2b904e
Revises: e3b8c29f714a
"""

from alembic import op
import sqlalchemy as sa


revision = "f18a7c2b904e"
down_revision = "e3b8c29f714a"
branch_labels = None
depends_on = None


def upgrade():
    # Existing text and links are intentionally discarded.
    op.drop_column("profile_fields", "link")
    op.drop_column("profile_fields", "value")
    op.add_column("profile_fields", sa.Column("value", sa.JSON(), nullable=False, server_default="[]"))


def downgrade():
    # Restore the old schema only. The original text and links cannot be recovered.
    op.drop_column("profile_fields", "value")
    op.add_column("profile_fields", sa.Column("value", sa.Text(), nullable=False, server_default=""))
    op.add_column("profile_fields", sa.Column("link", sa.String(), nullable=True))
