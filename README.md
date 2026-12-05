# LabelLens AI: Smart Product Label Analyzer

Aplikasi web lintas perangkat (mobile, tablet, desktop) untuk membaca dan memahami label kemasan produk makanan dan minuman menggunakan AI multimodal (Gemini API) tanpa database.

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
├── backend/            # FastAPI + Pydantic + Pillow + Gemini API + unit tests
├── frontend/           # React + Vite + Tailwind CSS
└── docs/               # Konsep proyek & rencana pengujian
```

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
