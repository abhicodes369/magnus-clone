"""Lists for the drop-downs, autocomplete words, and the status codes for the Links page."""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Country, Skill
from ..schemas import CountryOut, NamedOut

router = APIRouter(prefix="/api", tags=["Lists"])

TECHNOLOGIES = [
    "Angular", "AWS", "Azure", "C#", "CSS", "Django", "Docker", "FastAPI", "Flask", "Git", "Go", "HTML",
    "Java", "JavaScript", "Jenkins", "Kotlin", "Kubernetes", "MongoDB", "MySQL", "Node.js", "PHP",
    "PostgreSQL", "Python", "React", "Ruby", "Selenium", "Spring Boot", "SQL Server", "Swift", "TypeScript", "Vue",
]


@router.get("/countries", response_model=list[CountryOut])
def countries(db: Session = Depends(get_db)):
    return db.scalars(select(Country).order_by(Country.name).options(selectinload(Country.cities)))


@router.get("/skills", response_model=list[NamedOut])
def skills(db: Session = Depends(get_db)):
    return db.scalars(select(Skill).order_by(Skill.name))


@router.get("/technologies")
def technologies(q: str = "") -> list[str]:
    """Words that contain the typed text. Words that start with it come first."""
    q = q.strip().lower()
    if not q:
        return []
    found = [word for word in TECHNOLOGIES if q in word.lower()]
    return sorted(found, key=lambda word: (not word.lower().startswith(q), word.lower()))[:8]


@router.get("/status/{code}")
def status(code: int):
    """Answers with the requested status code, to show how each one behaves."""
    match code:
        case 200:
            return {"message": "200 OK: the request worked."}
        case 301:
            return RedirectResponse("/api/status/200", status_code=301)
        case 404:
            raise HTTPException(404, "404 Not Found: there is nothing at this address.")
        case 500:
            raise HTTPException(500, "500 Internal Server Error: this one is on purpose.")
    raise HTTPException(400, "Use 200, 301, 404 or 500.")
