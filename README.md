# LabelLens AI: Smart Product Label Analyzer

Aplikasi web lintas perangkat (mobile, tablet, desktop) untuk membaca dan memahami label kemasan produk makanan dan minuman menggunakan AI multimodal (Gemini API) tanpa database.

## Live Demo

- **Aplikasi Web:** https://labellens-ai-iota.vercel.app
- **Status API (`GET /api/health`):** https://labellens-ai-iota.vercel.app/api/health

## Fitur Utama

- **Upload & Validasi Multi-Foto:** Mendukung drag-and-drop, pemilihan file (JPG, JPEG, PNG, WebP, maks. 10 MB per file), serta kamera perangkat.
- **Ekstraksi Terstruktur (FastAPI + Pydantic + Gemini API):** Mengekstrak nama produk, merek, ukuran sajian, informasi nilai gizi (dengan pemisahan basis `per sajian` vs `per 100 g/ml`), daftar komposisi, dan bukti teks asli (`source_text`).
- **Sorotan Alergen Berbasis Bukti:** Membedakan status **Mengandung** (`explicitly_contains`), **Dapat mengandung** (`may_contain`), dan **Tidak terdeteksi pada teks yang terbaca** (`not_detected`), tanpa pernah mengklaim bebas alergen atau memberikan saran medis.
- **Penjelasan Istilah Sederhana:** Menjelaskan istilah teknis bahan dan nutrisi tanpa mengubah data asli kemasan.
- **Perbandingan Dua Label & Unduh Laporan:** Membandingkan dua hasil pemindaian dalam satu sesi browser serta mengunduh atau mencetak laporan ringkasan.

## Struktur Proyek

```text
Projek-LabelLens/
├── AGENTS.md           # Panduan kerja AI coding agent & sub-agent
├── DESIGN.md           # Sistem desain 3-lapis (ui-ux-pro-max + anti-slop)
├── README.md
├── vercel.json         # Routing single-domain Vercel (/api/* -> FastAPI, lainnya -> frontend/dist)
├── requirements.txt    # Dependensi Python untuk fungsi serverless Vercel
├── api/
│   └── index.py        # Entrypoint Python serverless yang mengekspos aplikasi FastAPI
├── backend/            # FastAPI + Pydantic + Pillow + Gemini API + unit tests
├── frontend/           # React + Vite + Tailwind CSS
└── docs/               # Konsep proyek & rencana pengujian
```

## Deploy ke Vercel (Single Domain)

Proyek ini sudah dikonfigurasi agar frontend Vite dan backend FastAPI berjalan pada **satu domain Vercel** tanpa masalah CORS dan tanpa membocorkan API key ke browser:

- Semua permintaan `/api/*` diarahkan ke `api/index.py` (FastAPI).
- Seluruh rute frontend diarahkan ke hasil build Vite di `frontend/dist`.
- Mode `[CONTOH]` dan fitur perbandingan tetap dapat diuji langsung meskipun `GEMINI_API_KEY` belum diisi di dashboard Vercel.

### Environment Variables di Vercel

Atur variabel berikut pada **Project Settings > Environment Variables** di dashboard Vercel:

| Variabel | Wajib | Default | Keterangan |
|---|---|---|---|
| `GEMINI_API_KEY` | Ya (untuk scan live) | *(kosong)* | API key Google Gemini (hanya dibaca di backend serverless) |
| `GEMINI_MODEL` | Opsional | `gemini-2.5-flash` | Nama model multimodal Gemini |
| `MAX_FILE_SIZE_MB` | Opsional | `10` | Batas ukuran per gambar (MB) |
| `MAX_IMAGES_PER_REQUEST` | Opsional | `5` | Jumlah maksimum gambar per analisis |
| `MAX_IMAGE_DIMENSION` | Opsional | `2048` | Resolusi maksimum sisi terpanjang setelah optimasi |
| `REQUEST_TIMEOUT_SECONDS` | Opsional | `45` | Timeout panggilan ke Gemini API (detik) |
| `ALLOWED_ORIGINS` | Opsional | `http://localhost:5173,http://127.0.0.1:5173` | Origin tambahan bila diperlukan (domain Vercel otomatis didukung) |

## Menjalankan Secara Lokal

### 1. Backend (FastAPI)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Isi GEMINI_API_KEY di dalam backend/.env
uvicorn app.main:app --reload --port 8000
```

Menjalankan automated tests backend:

```bash
cd backend
PYTHONPATH=. python3 -m unittest discover -s tests -v
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`. Vite secara otomatis meneruskan permintaan `/api/*` ke backend di `http://127.0.0.1:8000`.

## Push ke Repository GitHub

Repository ini sudah dikonfigurasi dengan remote `origin` menuju `https://github.com/FikriYuzaki/Projek-LabelLens.git`. Setelah mengekstrak arsip proyek di komputer lokal Anda:

```bash
cd Projek-LabelLens
git status
git push -u origin main
```

## Batasan Penggunaan

LabelLens AI adalah alat bantu membaca label kemasan, bukan alat diagnosis medis atau penentu keamanan konsumsi. Selalu periksa kemasan asli produk, terutama terkait alergen, nilai gizi, dan tanggal kedaluwarsa.
