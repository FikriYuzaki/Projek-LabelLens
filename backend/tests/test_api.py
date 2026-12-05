"""Comprehensive automated test suite for LabelLens AI backend."""

from __future__ import annotations

import io
import unittest

from fastapi.testclient import TestClient
from PIL import Image

from app.config import Settings
from app.main import create_app
from app.routes.label_routes import get_analyzer, get_settings
from app.schemas.label import (
    AllergenMention,
    IngredientItem,
    LabelAnalysisData,
    NutritionFact,
    ServingInformation,
    TermExplanation,
)
from app.services.gemini_service import AIServiceError, GeminiLabelAnalyzer


def _make_test_image_bytes(fmt: str = "PNG", size: tuple[int, int] = (320, 240)) -> bytes:
    buf = io.BytesIO()
    img = Image.new("RGB", size, color=(245, 240, 232))
    img.save(buf, format=fmt)
    return buf.getvalue()


class FakeSuccessAnalyzer:
    def __init__(self, payload: LabelAnalysisData) -> None:
        self.payload = payload

    async def analyze(self, images, language: str = "id") -> LabelAnalysisData:
        return self.payload


class FakeErrorAnalyzer:
    def __init__(self, code: str, message: str, status_code: int) -> None:
        self.code = code
        self.message = message
        self.status_code = status_code

    async def analyze(self, images, language: str = "id") -> LabelAnalysisData:
        raise AIServiceError(code=self.code, message=self.message, status_code=self.status_code)


class LabelLensBackendTests(unittest.TestCase):
    def setUp(self) -> None:
        self.app = create_app()
        self.client = TestClient(self.app)

    def tearDown(self) -> None:
        self.app.dependency_overrides.clear()

    def test_health_endpoint(self) -> None:
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["status"], "ok")
        self.assertIn("model", body)
        self.assertIn("ai_configured", body)

    def test_analyze_valid_image_with_nutrition_and_allergens(self) -> None:
        sample = LabelAnalysisData(
            product_name="Susu Oat Barista",
            brand="NusaGrain",
            product_category="Minuman nabati",
            serving_information=ServingInformation(
                serving_size="200 ml",
                servings_per_package="5 sajian",
            ),
            nutrition_facts=[
                NutritionFact(
                    name="Energi",
                    amount="110",
                    unit="kkal",
                    basis="per sajian",
                    source_text="Energi total 110 kkal per 200 ml",
                ),
                NutritionFact(
                    name="Gula",
                    amount="3.5",
                    unit="g",
                    basis="per 100 ml",
                    source_text="Gula 3,5 g / 100 ml",
                ),
            ],
            ingredients=[
                IngredientItem(name="Air", source_text="Air"),
                IngredientItem(name="Oat (10%)", source_text="Oat (10%)"),
            ],
            allergen_mentions=[
                AllergenMention(
                    name="Gluten (Oat)",
                    status="explicitly_contains",
                    evidence_text="Mengandung oat (gluten).",
                ),
                AllergenMention(
                    name="Kacang Kedelai",
                    status="may_contain",
                    evidence_text="Dapat mengandung kedelai karena diproduksi pada lini yang sama.",
                ),
            ],
            unreadable_sections=["Kode produksi di sudut kanan bawah buram"],
            general_explanation=["Minuman berbahan dasar oat dengan takaran saji 200 ml."],
            term_explanations=[
                TermExplanation(
                    term="Basis per sajian vs per 100 ml",
                    simple_explanation="Nilai per sajian mengacu pada 1 porsi (200 ml), sedangkan per 100 ml memudahkan perbandingan antar produk.",
                    category="nutrition",
                )
            ],
        )
        self.app.dependency_overrides[get_analyzer] = lambda: FakeSuccessAnalyzer(sample)

        img_bytes = _make_test_image_bytes("PNG")
        res = self.client.post(
            "/api/analyze-label",
            files=[("images", ("label.png", img_bytes, "image/png"))],
            data={"language": "id"},
        )
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertTrue(body["success"])
        self.assertEqual(body["data"]["product_name"], "Susu Oat Barista")
        self.assertEqual(len(body["data"]["allergen_mentions"]), 2)
        self.assertEqual(body["data"]["allergen_mentions"][0]["status"], "explicitly_contains")
        self.assertEqual(body["data"]["allergen_mentions"][1]["status"], "may_contain")
        self.assertTrue(len(body["data"]["verification_notes"]) >= 1)

    def test_analyze_multiple_images_without_nutrition_table(self) -> None:
        sample = LabelAnalysisData(
            product_name="Keripik Singkong Balado",
            brand="Sari Rasa",
            ingredients=[IngredientItem(name="Singkong", source_text="Singkong")],
            nutrition_facts=[],
            allergen_mentions=[],
            unreadable_sections=["Tabel informasi nilai gizi tidak tampak pada foto yang diunggah"],
        )
        self.app.dependency_overrides[get_analyzer] = lambda: FakeSuccessAnalyzer(sample)

        img1 = _make_test_image_bytes("JPEG")
        img2 = _make_test_image_bytes("WEBP")
        res = self.client.post(
            "/api/analyze-label",
            files=[
                ("images", ("front.jpg", img1, "image/jpeg")),
                ("images", ("back.webp", img2, "image/webp")),
            ],
            data={"language": "id"},
        )
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertTrue(body["success"])
        self.assertEqual(body["data"]["nutrition_facts"], [])

    def test_reject_non_image_file(self) -> None:
        res = self.client.post(
            "/api/analyze-label",
            files=[("images", ("document.pdf", b"%PDF-1.4 fake pdf", "application/pdf"))],
        )
        self.assertEqual(res.status_code, 400)
        body = res.json()
        self.assertFalse(body["success"])
        self.assertEqual(body["error"]["code"], "INVALID_IMAGE")

    def test_reject_corrupted_image_with_valid_mime(self) -> None:
        res = self.client.post(
            "/api/analyze-label",
            files=[("images", ("fake.png", b"not-real-png-bytes", "image/png"))],
        )
        self.assertEqual(res.status_code, 400)
        body = res.json()
        self.assertFalse(body["success"])
        self.assertEqual(body["error"]["code"], "INVALID_IMAGE")

    def test_reject_oversized_file(self) -> None:
        small_limit_settings = Settings(max_file_size_mb=1)
        self.app.dependency_overrides[get_settings] = lambda: small_limit_settings
        oversized = b"\x89PNG" + b"0" * (1024 * 1024 + 50)
        res = self.client.post(
            "/api/analyze-label",
            files=[("images", ("huge.png", oversized, "image/png"))],
        )
        self.assertEqual(res.status_code, 413)
        body = res.json()
        self.assertFalse(body["success"])
        self.assertEqual(body["error"]["code"], "FILE_TOO_LARGE")

    def test_ai_service_error_and_rate_limit(self) -> None:
        self.app.dependency_overrides[get_analyzer] = lambda: FakeErrorAnalyzer(
            code="RATE_LIMITED",
            message="Terlalu banyak permintaan.",
            status_code=429,
        )
        img = _make_test_image_bytes("PNG")
        res = self.client.post(
            "/api/analyze-label",
            files=[("images", ("label.png", img, "image/png"))],
        )
        self.assertEqual(res.status_code, 429)
        self.assertEqual(res.json()["error"]["code"], "RATE_LIMITED")

    def test_parse_invalid_ai_response_schema(self) -> None:
        bad_api_json = {
            "candidates": [
                {
                    "content": {
                        "parts": [
                            {"text": '{"allergen_mentions": [{"name": "Susu", "status": "bebas_alergen", "evidence_text": "x"}]}'}
                        ]
                    }
                }
            ]
        }
        with self.assertRaises(AIServiceError) as ctx:
            GeminiLabelAnalyzer.parse_and_validate_response(bad_api_json)
        self.assertEqual(ctx.exception.code, "INVALID_AI_RESPONSE")

    def test_parse_empty_unreadable_label(self) -> None:
        empty_api_json = {
            "candidates": [{"content": {"parts": [{"text": "{}"}]}}]
        }
        with self.assertRaises(AIServiceError) as ctx:
            GeminiLabelAnalyzer.parse_and_validate_response(empty_api_json)
        self.assertEqual(ctx.exception.code, "UNREADABLE_LABEL")

    def test_missing_gemini_api_key_returns_friendly_503(self) -> None:
        unconfigured_settings = Settings(gemini_api_key="")
        self.app.dependency_overrides[get_settings] = lambda: unconfigured_settings
        img = _make_test_image_bytes("PNG")
        res = self.client.post(
            "/api/analyze-label",
            files=[("images", ("label.png", img, "image/png"))],
        )
        self.assertEqual(res.status_code, 503)
        body = res.json()
        self.assertFalse(body["success"])
        self.assertEqual(body["error"]["code"], "AI_SERVICE_ERROR")
        self.assertIn("GEMINI_API_KEY", body["error"]["message"])
        self.assertIn("[CONTOH]", body["error"]["message"])

    def test_vercel_entrypoint_exports_fastapi_app(self) -> None:
        import importlib.util
        from pathlib import Path

        entrypoint = Path(__file__).resolve().parents[2] / "api" / "index.py"
        self.assertTrue(entrypoint.exists(), "api/index.py harus tersedia untuk deployment Vercel")
        spec = importlib.util.spec_from_file_location("vercel_api_index", entrypoint)
        assert spec is not None and spec.loader is not None
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        vercel_client = TestClient(module.app)
        res = vercel_client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], "ok")


if __name__ == "__main__":
    unittest.main()
