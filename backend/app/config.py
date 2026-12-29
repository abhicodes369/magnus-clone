"""Settings. Each one can be changed with an environment variable."""

import os
from pathlib import Path

DATA_DIR = Path(os.getenv("DATA_DIR", Path(__file__).resolve().parent.parent / "data"))
IMAGE_DIR = DATA_DIR / "images"

# SQLite needs no installation. Another database can be used by changing this address.
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{(DATA_DIR / 'magnus.db').as_posix()}")

SESSION_HOURS = 8
# Set to true when the site runs on https
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"

MAX_IMAGE_BYTES = 5 * 1024 * 1024
