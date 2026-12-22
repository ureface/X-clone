
"""add cascade delete to notifications

Revision ID: 8c91e4c27b21
Revises: 2539141a7170
Create Date: 2026-12-03 18:29:34.815662
"""

from typing import Sequence, Union

from alembic import op

# revision identifiers, used by Alembic.
revision: str = '8c91e4c27b21'
down_revision: Union[str, None] = '2539141a7170'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.drop_constraint(
        'notifications_post_id_fkey',
        'notifications',
        type_='foreignkey'
    )

    op.create_foreign_key(
        'notifications_post_id_fkey',
        'notifications',
        'posts',
        ['post_id'],
        ['id'],
        ondelete='CASCADE'
    )


def downgrade() -> None:
    op.drop_constraint(
        'notifications_post_id_fkey',
        'notifications',
        type_='foreignkey'
    )

    op.create_foreign_key(
        'notifications_post_id_fkey',
        'notifications',
        'posts',
        ['post_id'],
        ['id']
    )
