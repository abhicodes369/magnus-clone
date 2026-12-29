from fastapi import APIRouter, Cookie, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import config, security
from ..database import get_db
from ..models import User
from ..schemas import LoginIn, UserOut

router = APIRouter(prefix="/api/auth", tags=["Login"])

# Checked when the email is unknown, so both kinds of failed login take the same time
UNKNOWN_USER_HASH = security.hash_password("no user has this password")


@router.post("/login", response_model=UserOut)
def login(data: LoginIn, response: Response, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    matches = security.password_matches(data.password, user.password_hash if user else UNKNOWN_USER_HASH)
    if user is None or not matches:
        raise HTTPException(401, "Email or password is wrong.")

    response.set_cookie(
        security.COOKIE_NAME,
        security.start_session(db, user),
        max_age=config.SESSION_HOURS * 3600,
        httponly=True,  # JavaScript cannot read the cookie
        samesite="lax",  # other sites cannot send changes with this cookie
        secure=config.COOKIE_SECURE,
    )
    return user


@router.post("/logout", status_code=204)
def logout(response: Response, session: str | None = Cookie(None), db: Session = Depends(get_db)):
    if session:
        security.end_session(db, session)
    response.delete_cookie(security.COOKIE_NAME)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(security.current_user)):
    return user
