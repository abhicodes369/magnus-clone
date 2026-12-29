from math import ceil
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import City, Country, Employee, Skill
from ..schemas import EmployeeIn, EmployeeOut, EmployeePage

router = APIRouter(prefix="/api/employees", tags=["Employees"])

# Names are sorted without looking at capital letters
SORT_COLUMNS = {
    "id": Employee.id,
    "first_name": func.lower(Employee.first_name),
    "last_name": func.lower(Employee.last_name),
    "email": Employee.email,
    "mobile": Employee.mobile,
    "birth_date": Employee.birth_date,
    "country": func.lower(Country.name),
    "city": func.lower(func.coalesce(City.name, Employee.other_city)),
}
SortColumn = Literal["id", "first_name", "last_name", "email", "mobile", "birth_date", "country", "city"]


def find_employee(employee_id: int, db: Session) -> Employee:
    employee = db.get(Employee, employee_id)
    if employee is None:
        raise HTTPException(404, "This employee was not found. It may have been deleted.")
    return employee


def save(employee: Employee, data: EmployeeIn, db: Session) -> Employee:
    """Checks the rules that need the database, then saves. Used for both create and update."""
    if data.country_id and db.get(Country, data.country_id) is None:
        raise HTTPException(400, "The selected country does not exist.")
    if data.city_id:
        city = db.get(City, data.city_id)
        if city is None or city.country_id != data.country_id:
            raise HTTPException(400, "The selected city is not in the selected country.")

    skill_ids = set(data.skill_ids)
    skills = list(db.scalars(select(Skill).where(Skill.id.in_(skill_ids))))
    if len(skills) != len(skill_ids):
        raise HTTPException(400, "A selected skill does not exist.")

    for field, value in data.model_dump(exclude={"skill_ids"}).items():
        setattr(employee, field, value)
    employee.other_city = data.other_city or None
    employee.skills = skills

    db.add(employee)
    try:
        db.commit()
    except IntegrityError:
        # The email column is unique
        db.rollback()
        raise HTTPException(409, "Another employee already uses this email.")
    return employee


@router.get("", response_model=EmployeePage)
def search(
    name: str = "",
    mobile: str = "",
    sort: SortColumn = "id",
    direction: Literal["asc", "desc"] = "desc",
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = select(Employee).outerjoin(Employee.country).outerjoin(Employee.city)
    if name.strip():
        full_name = Employee.first_name + " " + Employee.last_name
        query = query.where(full_name.icontains(" ".join(name.split()), autoescape=True))
    if mobile.strip():
        query = query.where(Employee.mobile.contains(mobile.strip(), autoescape=True))

    total = db.scalar(select(func.count()).select_from(query.subquery()))
    pages = max(1, ceil(total / size))
    page = min(page, pages)  # the last page may be gone after a delete

    column = SORT_COLUMNS[sort]
    # Sorting by id as well keeps the order fixed when values are equal
    order = [column.desc(), Employee.id.desc()] if direction == "desc" else [column.asc(), Employee.id.asc()]
    items = db.scalars(
        query.order_by(*order)
        .offset((page - 1) * size)
        .limit(size)
        # Loads the related rows together, not with one query for each employee
        .options(selectinload(Employee.skills), selectinload(Employee.country), selectinload(Employee.city))
    ).all()
    return {"items": items, "total": total, "page": page, "pages": pages}


@router.get("/{employee_id}", response_model=EmployeeOut)
def read(employee_id: int, db: Session = Depends(get_db)):
    return find_employee(employee_id, db)


@router.post("", response_model=EmployeeOut, status_code=201)
def create(data: EmployeeIn, db: Session = Depends(get_db)):
    return save(Employee(), data, db)


@router.put("/{employee_id}", response_model=EmployeeOut)
def update(employee_id: int, data: EmployeeIn, db: Session = Depends(get_db)):
    return save(find_employee(employee_id, db), data, db)


@router.delete("/{employee_id}", status_code=204)
def delete(employee_id: int, db: Session = Depends(get_db)):
    db.delete(find_employee(employee_id, db))
    db.commit()
