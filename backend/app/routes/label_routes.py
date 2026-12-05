"""API routes for LabelLens AI."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, UploadFile
from fastapi.responses import JSONResponse

from app.config import Settings, get_settings
from app.schemas.label import (
    AnalyzeLabelSuccessResponse,
    ErrorDetail,
    ErrorResponse,
    HealthResponse,
    dump_model,
)
from app.services.gemini_service import AIServiceError, GeminiLabelAnalyzer
from app.utils.image_validator import ImageValidationError, ValidatedImage, validate_and_prepare_image

router = APIRouter(prefix="/api", tags=["LabelLens AI"])


def get_analyzer(settings: Settings = Depends(get_settings)) -> GeminiLabelAnalyzer:
    return GeminiLabelAnalyzer(settings=settings)


def _error_response(code: str, message: str, status_code: int) -> JSONResponse:
    payload = ErrorResponse(error=ErrorDetail(code=code, message=message))
    return JSONResponse(status_code=status_code, content=dump_model(payload))


@router.get("/health", response_model=HealthResponse)
async def health_check(settings: Settings = Depends(get_settings)) -> HealthResponse:
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        ai_configured=bool(settings.gemini_api_key),
        model=settings.gemini_model,
    )


@router.post(
    "/analyze-label",
    response_model=AnalyzeLabelSuccessResponse,
    responses={
        400: {"model": ErrorResponse},
        413: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
        429: {"model": ErrorResponse},
        502: {"model": ErrorResponse},
        503: {"model": ErrorResponse},
    },
)
async def analyze_label(
    images: Annotated[list[UploadFile], File(description="Satu atau beberapa foto label produk")],
    language: Annotated[str, Form()] = "id",
    settings: Settings = Depends(get_settings),
    analyzer: GeminiLabelAnalyzer = Depends(get_analyzer),
):
    if not images:
        return _error_response(
            code="INVALID_IMAGE",
            message="Unggah minimal satu foto label produk terlebih dahulu.",
            status_code=400,
        )

    if len(images) > settings.max_images_per_request:
        return _error_response(
            code="INVALID_IMAGE",
            message=f"Maksimal {settings.max_images_per_request} foto label per analisis.",
            status_code=400,
        )

    validated_images: list[ValidatedImage] = []
    try:
        for upload in images:
            try:
                raw_bytes = await upload.read()
            finally:
                await upload.close()

            validated = validate_and_prepare_image(
                raw_bytes=raw_bytes,
                filename=upload.filename or "label-image",
                content_type=upload.content_type,
                max_file_size_bytes=settings.max_file_size_bytes,
                max_dimension=settings.max_image_dimension,
            )
            validated_images.append(validated)
    except ImageValidationError as exc:
        return _error_response(code=exc.code, message=exc.message, status_code=exc.status_code)

    try:
        analysis_data = await analyzer.analyze(validated_images, language=language)
    except AIServiceError as exc:
        return _error_response(code=exc.code, message=exc.message, status_code=exc.status_code)

    return AnalyzeLabelSuccessResponse(success=True, data=analysis_data)
