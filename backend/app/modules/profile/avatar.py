import io

from fastapi import status
from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.exceptions import AppException

MAX_AVATAR_BYTES = 5 * 1024 * 1024  # 5 MB
AVATAR_OUTPUT_SIZE = 512
ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}


def validate_and_process_avatar(data: bytes) -> tuple[bytes, str]:
    """Validate magic bytes & Pillow image structure, crop 1:1 square, strip EXIF, export PNG."""
    if not data:
        raise AppException(
            code="EMPTY_FILE",
            message="Uploaded avatar file is empty.",
            status_code=status.HTTP_400_BAD_REQUEST,
        )
    if len(data) > MAX_AVATAR_BYTES:
        raise AppException(
            code="FILE_TOO_LARGE",
            message="Avatar image exceeds the maximum allowed size of 5 MB.",
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
        )

    try:
        with Image.open(io.BytesIO(data)) as verify_img:
            fmt = (verify_img.format or "").upper()
            verify_img.verify()
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise AppException(
            code="INVALID_IMAGE_FILE",
            message="Only valid JPEG, PNG, or WebP images are supported.",
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        ) from exc

    if fmt not in ALLOWED_IMAGE_FORMATS:
        raise AppException(
            code="INVALID_IMAGE_FILE",
            message="Only JPEG, PNG, and WebP images are supported for avatars.",
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        )

    with Image.open(io.BytesIO(data)) as raw_img:
        oriented = ImageOps.exif_transpose(raw_img)
        rgb = oriented.convert("RGB")
        fitted = ImageOps.fit(
            rgb,
            (AVATAR_OUTPUT_SIZE, AVATAR_OUTPUT_SIZE),
            method=Image.Resampling.LANCZOS,
            centering=(0.5, 0.5),
        )
        out = io.BytesIO()
        # Saving freshly rendered RGB pixels strips all EXIF/GPS metadata automatically.
        fitted.save(out, format="PNG", optimize=True)
        return out.getvalue(), "image/png"
