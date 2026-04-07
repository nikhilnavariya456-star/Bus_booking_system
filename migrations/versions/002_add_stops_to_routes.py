"""Add stops column to routes table

Revision ID: 002
Revises: 001
Create Date: 2026-04-03 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '002'
down_revision = '001'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('routes', sa.Column('stops', sa.JSON(), nullable=True, server_default='[]'))


def downgrade() -> None:
    op.drop_column('routes', 'stops')
