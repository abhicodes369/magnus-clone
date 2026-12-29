"""Passwords and login sessions."""

import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import Cookie, Depends, HTTPException
from sqlalchemy import delete
from sqlalchemy.orm import Session

from .config import SESSION_HOURS
from .database import get_db
from .models import LoginSession, User

COOKIE_NAME = "session"


def hash_password(password: str) -> str:
    """scrypt is slow on purpose, so stolen hashes are hard to guess. The salt makes equal passwords look different."""
    salt = secrets.token_bytes(16)
    key = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return f"{salt.hex()}${key.hex()}"


def password_matches(password: str, stored: str) -> bool:
    salt, key = stored.split("$")
    actual = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=2**14, r=8, p=1)
    return hmac.compare_digest(actual, bytes.fromhex(key))


def _now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def start_session(db: Session, user: User) -> str:
    """Returns a random token for the cookie. Only its hash is saved in the database."""
    db.execute(delete(LoginSession).where(LoginSession.expires_at < _now()))
    token = secrets.token_urlsafe(32)
    expires = _now() + timedelta(hours=SESSION_HOURS)
    db.add(LoginSession(token_hash=_hash_token(token), user_id=user.id, expires_at=expires))
    db.commit()
    return token


def end_session(db: Session, token: str) -> None:
    db.execute(delete(LoginSession).where(LoginSession.token_hash == _hash_token(token)))
    db.commit()


def current_user(session: str | None = Cookie(None), db: Session = Depends(get_db)) -> User:
    """Used by every route that needs a login."""
    login = db.get(LoginSession, _hash_token(session)) if session else None
    if login is None or login.expires_at < _now():
        raise HTTPException(401, "Please sign in.")
    return login.user
