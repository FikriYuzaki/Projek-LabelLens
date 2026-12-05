"""In-memory image validation and optimization using Pillow."""

from __future__ import annotations

import io
from dataclasses import dataclass
from PIL import Image, ImageOps, UnidentifiedImageError

ALLOWED_MIME_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
ALLOWED_PIL_FORMATS = {"JPEG", "PNG", "WEBP"}


class ImageValidationError(Exception):
    def __init__(self, code: str, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code


@dataclass
class ValidatedImage:
    filename: str
    mime_type: str
    data: bytes
    width: int
    height: int


def validate_and_prepare_image(
    raw_bytes: bytes,
    filename: str,
    content_type: str | None,
    max_file_size_bytes: int,
    max_dimension: int = 2048,
) -> ValidatedImage:
    """Validate MIME type, size, and actual image readability in memory without writing to disk."""
    if not raw_bytes:
        raise ImageValidationError(
            code="INVALID_IMAGE",
            message=f"File '{filename}' kosong atau tidak dapat dibaca.",
            status_code=400,
        )

    if len(raw_bytes) > max_file_size_bytes:
        limit_mb = max_file_size_bytes / (1024 * 1024)
        raise ImageValidationError(
            code="FILE_TOO_LARGE",
            message=f"Ukuran file '{filename}' melebihi batas maksimum {limit_mb:.0f} MB.",
            status_code=413,
        )

    normalized_mime = (content_type or "").lower().strip()
    if normalized_mime and normalized_mime not in ALLOWED_MIME_TYPES:
        raise ImageValidationError(
            code="INVALID_IMAGE",
            message="Format file tidak didukung. Gunakan gambar JPG, JPEG, PNG, atau WebP.",
            status_code=400,
        )

    try:
        with Image.open(io.BytesIO(raw_bytes)) as img_check:
            detected_format = (img_check.format or "").upper()
            img_check.verify()
    except Image.DecompressionBombError as exc:
        raise ImageValidationError(
            code="FILE_TOO_LARGE",
            message="Resolusi piksel gambar terlalu besar untuk diproses dengan aman.",
            status_code=413,
        ) from exc
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ImageValidationError(
            code="INVALID_IMAGE",
            message="Gambar rusak atau bukan file gambar yang valid. Silakan unggah foto lain.",
            status_code=400,
        ) from exc

    if detected_format not in ALLOWED_PIL_FORMATS:
        raise ImageValidationError(
            code="INVALID_IMAGE",
            message="Format gambar aktual tidak didukung. Gunakan JPG, PNG, atau WebP.",
            status_code=400,
        )

    with Image.open(io.BytesIO(raw_bytes)) as img:
        img = ImageOps.exif_transpose(img)
        width, height = img.size
        if width < 32 or height < 32:
            raise ImageValidationError(
                code="INVALID_IMAGE",
                message="Resolusi gambar terlalu kecil untuk membaca teks pada label.",
                status_code=400,
            )

        if max(width, height) > max_dimension:
            img.thumbnail((max_dimension, max_dimension), Image.Resampling.LANCZOS)
            width, height = img.size

        output_buf = io.BytesIO()
        if detected_format == "PNG":
            if img.mode not in ("RGB", "RGBA"):
                img = img.convert("RGB")
            img.save(output_buf, format="PNG", optimize=True)
            out_mime = "image/png"
        elif detected_format == "WEBP":
            if img.mode not in ("RGB", "RGBA"):
                img = img.convert("RGB")
            img.save(output_buf, format="WEBP", quality=88)
            out_mime = "image/webp"
        else:
            if img.mode != "RGB":
                img = img.convert("RGB")
            img.save(output_buf, format="JPEG", quality=88, optimize=True)
            out_mime = "image/jpeg"

        prepared_bytes = output_buf.getvalue()

    return ValidatedImage(
        filename=filename or "label-image",
        mime_type=out_mime,
        data=prepared_bytes,
        width=width,
        height=height,
    )
