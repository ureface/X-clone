"""merge branches

Revision ID: 509d64454166
Revises: 612894f3f44c, e6ddbc27f1af, fe7240019ec7
Create Date: 2026-02-22 14:59:20.149303

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '509d64454166'
down_revision: Union[str, None] = ('612894f3f44c', 'e6ddbc27f1af', 'fe7240019ec7')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
