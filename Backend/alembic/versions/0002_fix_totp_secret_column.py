"""fix totp_secret column name mismatch on users table

Revision ID: 0002_fix_totp_secret_column
Revises: 0001_initial
Create Date: 2026-12-27 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '0002_fix_totp_secret_column'
down_revision = '0001_initial'
branch_labels = None
depends_on = None


def upgrade():
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if 'users' not in inspector.get_table_names():
        return

    columns = {col['name'] for col in inspector.get_columns('users')}

    if 'is_2fa_enabled' not in columns:
        op.add_column(
            'users',
            sa.Column(
                'is_2fa_enabled',
                sa.Boolean(),
                nullable=False,
                server_default=sa.text('false'),
            ),
        )

    if 'totp_secret' not in columns:
        if 'two_factor_secret' in columns:
            with op.batch_alter_table('users') as batch_op:
                batch_op.alter_column(
                    'two_factor_secret',
                    new_column_name='totp_secret',
                    existing_type=sa.String(length=255),
                    type_=sa.String(length=32),
                    existing_nullable=True,
                )
        else:
            op.add_column(
                'users',
                sa.Column('totp_secret', sa.String(length=32), nullable=True),
            )


def downgrade():
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if 'users' not in inspector.get_table_names():
        return

    columns = {col['name'] for col in inspector.get_columns('users')}
    if 'totp_secret' in columns and 'two_factor_secret' not in columns:
        with op.batch_alter_table('users') as batch_op:
            batch_op.alter_column(
                'totp_secret',
                new_column_name='two_factor_secret',
                existing_type=sa.String(length=32),
                type_=sa.String(length=255),
                existing_nullable=True,
            )
