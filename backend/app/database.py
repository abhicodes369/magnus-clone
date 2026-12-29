from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from . import config

config.IMAGE_DIR.mkdir(parents=True, exist_ok=True)

is_sqlite = config.DATABASE_URL.startswith("sqlite")
engine = create_engine(
    config.DATABASE_URL,
    connect_args={"check_same_thread": False} if is_sqlite else {},
)

if is_sqlite:

    @event.listens_for(engine, "connect")
    def turn_on_foreign_keys(connection, _record):
        # SQLite ignores foreign keys unless this is set for every connection
        connection.execute("PRAGMA foreign_keys = ON")


SessionLocal = sessionmaker(engine)


class Base(DeclarativeBase):
    pass


def get_db():
    """Gives each request its own database session and closes it afterwards."""
    with SessionLocal() as db:
        yield db
