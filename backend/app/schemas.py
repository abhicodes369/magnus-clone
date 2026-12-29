"""Shape and rules of the data that the API receives and returns."""

import re
from datetime import date
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, BeforeValidator, ConfigDict, model_validator

NAME_PATTERN = re.compile(r"[^\W\d_]+(?:[ .'-]+[^\W\d_]+)*\.?")
EMAIL_PATTERN = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")


def text(label: str, maximum: int, required: bool = True):
    """A text type that removes outer spaces and checks the length."""

    def check(value: object) -> str:
        value = value.strip() if isinstance(value, str) else ""
        if required and not value:
            raise ValueError(f"Please enter {label}.")
        if len(value) > maximum:
            raise ValueError(f"Use {maximum} characters or fewer.")
        return value

    return BeforeValidator(check)


def check_person_name(value: str) -> str:
    if not NAME_PATTERN.fullmatch(value):
        raise ValueError("Use letters only. Spaces, hyphens, dots and apostrophes are allowed between them.")
    return value


def check_email(value: str) -> str:
    if not EMAIL_PATTERN.fullmatch(value):
        raise ValueError("Please enter a valid email address.")
    return value.lower()


def check_mobile(value: str) -> str:
    if not re.fullmatch(r"[0-9]{10}", value):
        raise ValueError("Mobile number must have 10 digits.")
    return value


def check_birth_date(value: date | None) -> date | None:
    if value and value > date.today():
        raise ValueError("Date of birth cannot be in the future.")
    if value and value.year < 1900:
        raise ValueError("Please check the year of birth.")
    return value


class LoginIn(BaseModel):
    email: Annotated[str, text("email", 100)]
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str
    email: str


class EmployeeIn(BaseModel):
    first_name: Annotated[str, text("first name", 20), AfterValidator(check_person_name)]
    last_name: Annotated[str, text("last name", 20), AfterValidator(check_person_name)]
    email: Annotated[str, text("email", 100), AfterValidator(check_email)]
    mobile: Annotated[str, text("mobile number", 10), AfterValidator(check_mobile)]
    birth_date: Annotated[date | None, AfterValidator(check_birth_date)] = None
    gender: Literal["Male", "Female", "Other"]
    address: Annotated[str, text("address", 250, required=False)] = ""
    country_id: int | None = None
    city_id: int | None = None
    other_city: Annotated[str, text("city", 50, required=False)] = ""
    skill_ids: list[int] = []

    @model_validator(mode="after")
    def one_city(self):
        if self.city_id and self.other_city:
            raise ValueError("Choose a city from the list or enter another city, not both.")
        return self


class NamedOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class CountryOut(NamedOut):
    cities: list[NamedOut]


class EmployeeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str
    last_name: str
    email: str
    mobile: str
    birth_date: date | None
    gender: str
    address: str
    country: NamedOut | None
    city: NamedOut | None
    other_city: str | None
    skills: list[NamedOut]


class EmployeePage(BaseModel):
    items: list[EmployeeOut]
    total: int
    page: int
    pages: int


class ImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    size: int
