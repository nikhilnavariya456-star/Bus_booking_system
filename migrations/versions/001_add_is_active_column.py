"""Add is_active column to users table

Revision ID: 001
Revises: 
Create Date: 2026-04-02 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Add is_active column to users table with default value True
    op.add_column('users', sa.Column('is_active', sa.Boolean(), nullable=False, server_default='1'))


def downgrade() -> None:
    # Remove is_active column when rolling back
    op.drop_column('users', 'is_active')
