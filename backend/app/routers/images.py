from io import BytesIO
from pathlib import PurePath
from uuid import uuid4

from fastapi import APIRouter, Depends, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from PIL import Image as PillowImage
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import config
from ..database import get_db
from ..models import Image
from ..schemas import ImageOut

router = APIRouter(prefix="/api/images", tags=["Images"])

# Image format: file extension and content type
FORMATS = {
    "JPEG": ("jpg", "image/jpeg"),
    "PNG": ("png", "image/png"),
    "GIF": ("gif", "image/gif"),
    "WEBP": ("webp", "image/webp"),
}


def find_image(image_id: int, db: Session) -> Image:
    image = db.get(Image, image_id)
    if image is None:
        raise HTTPException(404, "This image was not found. It may have been deleted.")
    return image


def detect_format(content: bytes) -> str:
    """Reads the file itself. The file name can be wrong, for example a program renamed to photo.png."""
    try:
        with PillowImage.open(BytesIO(content), formats=list(FORMATS)) as picture:
            picture.verify()
            return picture.format
    except Exception:
        raise HTTPException(400, "This file is not a valid JPG, PNG, GIF or WEBP image.")


@router.get("", response_model=list[ImageOut])
def list_images(db: Session = Depends(get_db)):
    return db.scalars(select(Image).order_by(Image.id.desc()))


@router.post("", response_model=ImageOut, status_code=201)
def upload(file: UploadFile, name: str = Form(""), db: Session = Depends(get_db)):
    content = file.file.read(config.MAX_IMAGE_BYTES + 1)
    if len(content) > config.MAX_IMAGE_BYTES:
        raise HTTPException(413, "The image must be 5 MB or smaller.")
    extension, content_type = FORMATS[detect_format(content)]

    title = name.strip() or PurePath(file.filename or "image").stem
    stored_name = f"{uuid4().hex}.{extension}"
    path = config.IMAGE_DIR / stored_name
    path.write_bytes(content)

    image = Image(
        name=f"{title[:90]}.{extension}",
        stored_name=stored_name,
        content_type=content_type,
        size=len(content),
    )
    db.add(image)
    try:
        db.commit()
    except Exception:
        path.unlink(missing_ok=True)  # no file without a database row
        raise
    return image


@router.get("/{image_id}/file")
def show(image_id: int, download: bool = False, db: Session = Depends(get_db)):
    image = find_image(image_id, db)
    path = config.IMAGE_DIR / image.stored_name
    if not path.is_file():
        raise HTTPException(404, "The image file is missing.")
    return FileResponse(
        path,
        media_type=image.content_type,
        filename=image.name,
        content_disposition_type="attachment" if download else "inline",
        headers={"X-Content-Type-Options": "nosniff"},
    )


@router.delete("/{image_id}", status_code=204)
def delete(image_id: int, db: Session = Depends(get_db)):
    image = find_image(image_id, db)
    db.delete(image)
    db.commit()
    (config.IMAGE_DIR / image.stored_name).unlink(missing_ok=True)
