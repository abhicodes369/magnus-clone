"""Database tables."""

from datetime import date, datetime

from sqlalchemy import Column, ForeignKey, String, Table, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base

# An employee has many skills and a skill belongs to many employees
employee_skills = Table(
    "employee_skills",
    Base.metadata,
    Column("employee_id", ForeignKey("employees.id", ondelete="CASCADE"), primary_key=True),
    Column("skill_id", ForeignKey("skills.id"), primary_key=True),
)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(100), unique=True)
    name: Mapped[str] = mapped_column(String(50))
    password_hash: Mapped[str] = mapped_column(String(200))


class LoginSession(Base):
    __tablename__ = "login_sessions"

    token_hash: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    expires_at: Mapped[datetime]

    user: Mapped[User] = relationship()


class Country(Base):
    __tablename__ = "countries"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(50), unique=True)

    cities: Mapped[list["City"]] = relationship(back_populates="country", order_by="City.name")


class City(Base):
    __tablename__ = "cities"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(50))
    country_id: Mapped[int] = mapped_column(ForeignKey("countries.id"))

    country: Mapped[Country] = relationship(back_populates="cities")


class Skill(Base):
    __tablename__ = "skills"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(50), unique=True)


class Employee(Base):
    __tablename__ = "employees"

    id: Mapped[int] = mapped_column(primary_key=True)
    first_name: Mapped[str] = mapped_column(String(20))
    last_name: Mapped[str] = mapped_column(String(20))
    email: Mapped[str] = mapped_column(String(100), unique=True)
    mobile: Mapped[str] = mapped_column(String(10))
    birth_date: Mapped[date | None]
    gender: Mapped[str] = mapped_column(String(6))
    address: Mapped[str] = mapped_column(String(250), default="")
    country_id: Mapped[int | None] = mapped_column(ForeignKey("countries.id"))
    city_id: Mapped[int | None] = mapped_column(ForeignKey("cities.id"))
    # Used when the city is not in the list
    other_city: Mapped[str | None] = mapped_column(String(50))

    country: Mapped[Country | None] = relationship()
    city: Mapped[City | None] = relationship()
    skills: Mapped[list[Skill]] = relationship(secondary=employee_skills, order_by=Skill.name)


class Image(Base):
    __tablename__ = "images"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    # Name on the disk. It is made by the server, never taken from the user.
    stored_name: Mapped[str] = mapped_column(String(50), unique=True)
    content_type: Mapped[str] = mapped_column(String(30))
    size: Mapped[int]
    uploaded_at: Mapped[datetime] = mapped_column(server_default=func.now())
