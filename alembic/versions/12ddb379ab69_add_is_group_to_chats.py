"""add is_group to chats

Revision ID: 12ddb379ab69
Revises: 8c91e4c27b21
Create Date: 2026-12-27 00:06:17.624439

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '12ddb379ab69'
down_revision: Union[str, None] = '8c91e4c27b21'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("chats", sa.Column("is_group", sa.Boolean(), nullable=False, server_default=sa.false()))
    op.execute("UPDATE chats SET is_group = true WHERE id IN "
               "(SELECT chat_id FROM chatmembers GROUP BY chat_id HAVING COUNT(*) > 2)")


def downgrade() -> None:
    op.drop_column("chats", "is_group")
