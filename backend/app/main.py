"""Starts the API. Run with: uvicorn app.main:app --reload"""

from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from .database import Base, SessionLocal, engine
from .routers import auth, employees, images, lookups
from .security import current_user
from .seed import seed


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed(db)
    yield


app = FastAPI(title="Magnus Clone API", lifespan=lifespan)

app.include_router(auth.router)
for router in (employees.router, images.router, lookups.router):
    app.include_router(router, dependencies=[Depends(current_user)])


@app.exception_handler(RequestValidationError)
async def validation_error(_request: Request, error: RequestValidationError):
    """Changes the error list into {field: message}, so that the form can show each message next to its field."""
    fields = {}
    messages = []
    for item in error.errors():
        message = item["msg"].removeprefix("Value error, ")
        field = item["loc"][1] if len(item["loc"]) > 1 else None
        if isinstance(field, str):
            fields.setdefault(field, message)
        else:
            messages.append(message)
    detail = messages[0] if messages else "Please correct the marked fields."
    return JSONResponse({"detail": detail, "fields": fields}, status_code=422)
