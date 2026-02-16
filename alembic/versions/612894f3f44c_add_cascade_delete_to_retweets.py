"""add cascade delete to retweets

Revision ID: 612894f3f44c
Revises: a4ee5c5c4f3c
Create Date: 2026-02-14 18:58:43.923930

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '612894f3f44c'
down_revision: Union[str, None] = 'a4ee5c5c4f3c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
