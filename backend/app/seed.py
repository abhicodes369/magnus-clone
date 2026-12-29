"""First data: the demo user, the lists and sample employees. All the people are made up."""

from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import City, Country, Employee, Skill, User
from .security import hash_password

DEMO_EMAIL = "demo@example.com"
DEMO_PASSWORD = "magnus-demo"

COUNTRIES = {
    "Australia": ["Melbourne", "Perth", "Sydney"],
    "Canada": ["Montreal", "Toronto", "Vancouver"],
    "Germany": ["Berlin", "Hamburg", "Munich"],
    "India": ["Bengaluru", "Chennai", "Delhi", "Hyderabad", "Mumbai", "Pune"],
    "Singapore": ["Singapore"],
    "United Kingdom": ["Leeds", "London", "Manchester"],
    "United States": ["Austin", "Boston", "New York", "Seattle"],
}

SKILLS = ["AWS", "DevOps", "Full Stack Developer", "Middleware", "QA Automation", "Web Services"]

PEOPLE = [
    ("Asha", "Rao", "Female", "Hyderabad"), ("Ravi", "Kumar", "Male", "Chennai"),
    ("Meera", "Nair", "Female", "Bengaluru"), ("Arjun", "Singh", "Male", "Delhi"),
    ("Priya", "Shah", "Female", "Mumbai"), ("Kiran", "Reddy", "Other", "Hyderabad"),
    ("John", "Miller", "Male", "London"), ("Emma", "Clark", "Female", "Leeds"),
    ("Liam", "Walker", "Male", "Toronto"), ("Sofia", "Weber", "Female", "Berlin"),
    ("Noah", "Fischer", "Male", "Munich"), ("Grace", "Tan", "Female", "Singapore"),
    ("Daniel", "Lim", "Male", "Singapore"), ("Olivia", "Hall", "Female", "Sydney"),
    ("Lucas", "Young", "Male", "Perth"), ("Anita", "Das", "Female", "Pune"),
    ("Vikram", "Joshi", "Male", "Pune"), ("Hannah", "Scott", "Female", "Boston"),
    ("Ethan", "Brooks", "Male", "Austin"), ("Neha", "Gupta", "Female", "Delhi"),
    ("Omar", "Khan", "Male", "Manchester"), ("Chloe", "Martin", "Female", "Montreal"),
    ("Suresh", "Babu", "Male", "Chennai"), ("Leela", "Menon", "Female", "Bengaluru"),
]


def seed(db: Session) -> None:
    """Runs at every start, but adds the data only if the database is empty."""
    if db.scalar(select(User.id).limit(1)):
        return

    db.add(User(email=DEMO_EMAIL, name="Demo User", password_hash=hash_password(DEMO_PASSWORD)))
    skills = [Skill(name=name) for name in SKILLS]
    db.add_all(skills)

    cities = {}
    for country_name, city_names in COUNTRIES.items():
        country = Country(name=country_name)
        db.add(country)
        for name in city_names:
            cities[name] = City(name=name)
            country.cities.append(cities[name])

    for number, (first, last, gender, city) in enumerate(PEOPLE, start=1):
        db.add(
            Employee(
                first_name=first,
                last_name=last,
                email=f"{first}.{last}@example.com".lower(),
                mobile=f"90000{number:05}",
                birth_date=date(1985 + number % 15, 1 + number % 12, 1 + number),
                gender=gender,
                address=f"{number} Sample Street",
                country=cities[city].country,
                city=cities[city],
                skills=[skills[number % 6], skills[(number + 2) % 6]],
            )
        )
    db.commit()
