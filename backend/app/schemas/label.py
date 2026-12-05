"""Pydantic schemas for LabelLens AI responses and validation (compatible with Pydantic v1 & v2)."""

from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field

try:
    from pydantic import field_validator as _pydantic_v2_validator  # type: ignore

    PYDANTIC_V2 = True
except ImportError:
    from pydantic import validator as _pydantic_v1_validator  # type: ignore

    PYDANTIC_V2 = False


def dump_model(model: BaseModel) -> dict:
    if hasattr(model, "model_dump"):
        return model.model_dump()
    return model.dict()


def validate_model(cls: type[BaseModel], payload: dict):
    if hasattr(cls, "model_validate"):
        return cls.model_validate(payload)
    return cls.parse_obj(payload)


class ServingInformation(BaseModel):
    serving_size: Optional[str] = Field(default=None, description="Ukuran sajian sesuai label, mis. '30 g'")
    servings_per_package: Optional[str] = Field(default=None, description="Jumlah sajian per kemasan jika tercantum")


class NutritionFact(BaseModel):
    name: str = Field(..., min_length=1, description="Nama zat gizi sesuai label")
    amount: Optional[str] = Field(default=None, description="Jumlah sesuai tulisan label tanpa dibulatkan")
    unit: Optional[str] = Field(default=None, description="Satuan, mis. 'kkal', 'g', 'mg'")
    basis: str = Field(
        default="tidak disebutkan",
        description="Basis penyajian seperti 'per sajian' atau 'per 100 g/ml'",
    )
    source_text: str = Field(..., min_length=1, description="Potongan teks asli yang terbaca pada label")


class IngredientItem(BaseModel):
    name: str = Field(..., min_length=1, description="Nama bahan sesuai teks label")
    source_text: str = Field(..., min_length=1, description="Potongan teks asli pada label")


class AllergenMention(BaseModel):
    name: str = Field(..., min_length=1, description="Nama alergen yang disebutkan pada label")
    status: Literal["explicitly_contains", "may_contain", "not_detected"] = Field(
        ...,
        description="Status pernyataan alergen: 'explicitly_contains', 'may_contain', atau 'not_detected'",
    )
    evidence_text: str = Field(
        ...,
        min_length=1,
        description="Bukti teks dari label atau keterangan bahwa tidak terdeteksi pada teks yang terbaca",
    )


class TermExplanation(BaseModel):
    term: str = Field(..., min_length=1, description="Istilah komposisi atau nutrisi pada label")
    simple_explanation: str = Field(..., min_length=1, description="Penjelasan bahasa sederhana tanpa klaim medis")
    category: Literal["ingredient", "nutrition", "allergen", "general"] = Field(default="general")


class LabelAnalysisData(BaseModel):
    product_name: Optional[str] = Field(default=None)
    brand: Optional[str] = Field(default=None)
    product_category: Optional[str] = Field(default=None)
    serving_information: ServingInformation = Field(default_factory=ServingInformation)
    nutrition_facts: list[NutritionFact] = Field(default_factory=list)
    ingredients: list[IngredientItem] = Field(default_factory=list)
    allergen_mentions: list[AllergenMention] = Field(default_factory=list)
    unreadable_sections: list[str] = Field(default_factory=list)
    general_explanation: list[str] = Field(default_factory=list)
    term_explanations: list[TermExplanation] = Field(default_factory=list)
    verification_notes: list[str] = Field(
        default_factory=lambda: [
            "Periksa kembali informasi pada kemasan asli, terutama terkait alergen, nilai gizi, dan petunjuk konsumsi."
        ]
    )

    if PYDANTIC_V2:

        @_pydantic_v2_validator("verification_notes", mode="after")
        @classmethod
        def ensure_verification_note(cls, notes: list[str]) -> list[str]:
            cleaned = [n.strip() for n in notes if n and n.strip()]
            mandatory = "Periksa kembali informasi pada kemasan asli, terutama terkait alergen, nilai gizi, dan petunjuk konsumsi."
            return cleaned or [mandatory]

    else:

        @_pydantic_v1_validator("verification_notes", always=True)
        @classmethod
        def ensure_verification_note(cls, notes: list[str]) -> list[str]:
            cleaned = [n.strip() for n in (notes or []) if n and n.strip()]
            mandatory = "Periksa kembali informasi pada kemasan asli, terutama terkait alergen, nilai gizi, dan petunjuk konsumsi."
            return cleaned or [mandatory]


class ErrorDetail(BaseModel):
    code: Literal[
        "INVALID_IMAGE",
        "FILE_TOO_LARGE",
        "UNREADABLE_LABEL",
        "AI_SERVICE_ERROR",
        "INVALID_AI_RESPONSE",
        "RATE_LIMITED",
    ]
    message: str


class AnalyzeLabelSuccessResponse(BaseModel):
    success: Literal[True] = True
    data: LabelAnalysisData


class ErrorResponse(BaseModel):
    success: Literal[False] = False
    error: ErrorDetail


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"
    service: str
    version: str
    ai_configured: bool
    model: str
