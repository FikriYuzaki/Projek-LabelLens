# Rencana & Laporan Pengujian — LabelLens AI

## 1. Pengujian Backend (FastAPI + Pydantic + Pillow)

Jalankan dari direktori `backend/`:

```bash
PYTHONPATH=. python3 -m unittest discover -s tests -v
```

### Matriks Skenario Pengujian

| Skenario | Endpoint / Modul | Hasil yang Diharapkan | Status |
|---|---|---|---|
| Health check | `GET /api/health` | HTTP 200, status `ok`, info model & status konfigurasi AI | Lulus |
| Foto label jelas + nutrisi + alergen | `POST /api/analyze-label` | HTTP 200, `success: true`, membedakan `explicitly_contains` vs `may_contain`, menjaga basis `per sajian` vs `per 100 ml` | Lulus |
| Multi-foto tanpa tabel nutrisi | `POST /api/analyze-label` | HTTP 200, `nutrition_facts: []`, mencatat bagian tidak tersedia | Lulus |
| File bukan gambar (PDF) | `POST /api/analyze-label` | HTTP 400, `INVALID_IMAGE` | Lulus |
| File rusak dengan MIME gambar | `POST /api/analyze-label` | HTTP 400, `INVALID_IMAGE` (ditolak Pillow) | Lulus |
| File melewati batas ukuran | `POST /api/analyze-label` | HTTP 413, `FILE_TOO_LARGE` | Lulus |
| Layanan AI rate-limited / gagal | `POST /api/analyze-label` | HTTP 429/502, `RATE_LIMITED` / `AI_SERVICE_ERROR` | Lulus |
| Respons AI melanggar skema (mis. klaim `bebas_alergen`) | `GeminiLabelAnalyzer.parse_and_validate_response` | Ditolak dengan `INVALID_AI_RESPONSE` | Lulus |
| Respons AI kosong / tidak terbaca | `GeminiLabelAnalyzer.parse_and_validate_response` | Ditolak dengan `UNREADABLE_LABEL` | Lulus |

## 2. Pengujian Cross-Platform & Responsive UI

Pengujian dilakukan pada tiga kelas viewport utama:
- **Mobile**: `375 x 812` (iPhone SE/13/14/15 portrait)
- **Tablet**: `768 x 1024` (iPad portrait)
- **Desktop**: `1440 x 900` (Laptop/Desktop wide)

Checklist verifikasi anti-bug lintas perangkat:
- Zero horizontal scroll (`document.documentElement.scrollWidth <= window.innerWidth`).
- Zero uncaught runtime errors dan zero console errors.
- Target sentuh minimum `44x44px` pada tombol navigasi, upload, tab, dan aksi utama.
- Tabel nutrisi memiliki wrapper scroll responsif / tata letak kartu adaptif di mobile agar tidak terpotong.
- Pratinjau gambar menggunakan `max-w-full` dan `object-contain` / `aspect-ratio` aman tanpa distorsi.
- Seluruh kontrol interaktif (upload file, contoh produk, ganti bahasa, penjelasan istilah, perbandingan dua label, ekspor/cetak laporan) terverifikasi mengubah state dan merender UI dengan benar.
