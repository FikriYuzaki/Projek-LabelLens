# LabelLens AI — Smart Product Label Analyzer

> Dokumen konsep proyek Rekayasa Perangkat Lunak (RPL)  
> Platform: Website  
> Pendekatan: Multimodal AI + OCR / ekstraksi teks  
> Penyimpanan: Tanpa database

---

## 1. Ringkasan Proyek

**LabelLens AI** adalah aplikasi website yang membantu pengguna memahami informasi pada label kemasan produk melalui foto. Pengguna mengunggah gambar bagian kemasan yang memuat komposisi, informasi nilai gizi, ukuran sajian, dan peringatan alergen. Sistem kemudian memproses gambar menggunakan teknologi pengenalan teks dan AI multimodal untuk mengekstrak informasi penting, menyusunnya menjadi data terstruktur, serta menjelaskan istilah yang sulit dipahami dengan bahasa yang lebih sederhana.

LabelLens AI dirancang sebagai **alat bantu membaca dan memahami label**, bukan alat diagnosis kesehatan, penentu keamanan konsumsi, atau pengganti saran tenaga kesehatan. Sistem hanya boleh menyampaikan informasi yang terlihat atau tertulis pada label. Jika suatu teks tidak terbaca, sistem harus menandainya sebagai tidak terbaca atau belum teridentifikasi, bukan mengarang nilainya.

### Nilai utama

- Membantu pengguna membaca tulisan kecil pada kemasan.
- Mengubah informasi label yang padat menjadi ringkasan terstruktur.
- Menyoroti bahan dan peringatan alergen yang memang tercantum pada label.
- Menjelaskan istilah komposisi atau nutrisi dengan bahasa sederhana.
- Tidak memerlukan akun maupun database untuk menjalankan fungsi utama.

---

## 2. Latar Belakang Masalah

Informasi pada kemasan produk sering disajikan dalam ukuran teks kecil, menggunakan istilah teknis, atau diletakkan pada bagian kemasan yang sulit dibaca. Pengguna mungkin ingin mengetahui komposisi, ukuran sajian, jumlah gula, natrium, lemak, atau peringatan alergen, tetapi harus mencari dan memahami informasi tersebut secara manual.

Masalah yang ingin dibantu oleh LabelLens AI adalah **kesulitan membaca, menemukan, dan memahami informasi pada label produk**. Dengan mengunggah foto, pengguna dapat memperoleh hasil ekstraksi serta penjelasan yang lebih teratur.

Proyek ini juga menjadi penerapan AI yang memiliki tugas jelas: memahami gambar label, mengambil informasi yang relevan, dan mengubahnya menjadi keluaran terstruktur. AI bukan ditempatkan sebagai chatbot umum.

---

## 3. Tujuan Proyek

1. Membuat website yang dapat menerima foto label produk dari pengguna.
2. Mengekstrak informasi utama pada label, seperti nama produk, komposisi, ukuran sajian, dan nilai gizi jika tersedia.
3. Mengidentifikasi penyebutan alergen atau peringatan seperti “mengandung” dan “dapat mengandung” apabila tercantum pada label.
4. Menyajikan ringkasan informasi dalam tampilan yang mudah dibaca.
5. Memberikan penjelasan sederhana tanpa mengubah data asli yang tercetak pada kemasan.
6. Menghasilkan laporan yang dapat diunduh tanpa menyimpan riwayat analisis pada server.

---

## 4. Target Pengguna

- Konsumen yang ingin memahami informasi pada kemasan produk.
- Mahasiswa atau masyarakat umum yang sedang mempelajari label pangan.
- Pengguna yang membutuhkan bantuan membaca teks kecil pada kemasan.
- Pengguna yang ingin membandingkan informasi dari beberapa label secara manual.

**Batas sasaran:** versi awal difokuskan pada label produk makanan dan minuman kemasan. Produk nonpangan dapat dipertimbangkan pada pengembangan berikutnya.

---

## 5. Ruang Lingkup dan Batasan Sistem

### 5.1 Ruang lingkup versi awal (MVP)

- Pengguna dapat mengunggah satu atau beberapa foto label dari satu produk, misalnya bagian depan dan bagian belakang kemasan.
- Sistem memeriksa format, ukuran, dan keterbacaan gambar.
- AI mengekstrak informasi yang terlihat pada gambar.
- Sistem menampilkan komposisi, informasi nutrisi, ukuran sajian, dan penyebutan alergen jika tersedia.
- Sistem memberikan penjelasan sederhana untuk istilah yang dipilih.
- Pengguna dapat mengunduh hasil analisis.
- Data analisis hanya tersedia selama sesi berjalan dan tidak menjadi riwayat akun.

### 5.2 Batasan

- Sistem tidak menentukan apakah suatu produk aman dikonsumsi oleh pengguna tertentu.
- Sistem tidak mendiagnosis alergi, penyakit, atau kondisi medis.
- Sistem tidak menyimpulkan bahwa produk “sehat”, “tidak sehat”, atau cocok untuk kondisi medis tertentu.
- Sistem tidak boleh menyatakan suatu alergen pasti tidak ada hanya karena tidak ditemukan pada foto. Informasi yang tidak ditemukan harus ditulis sebagai **“tidak terdeteksi pada teks yang terbaca”**, bukan “bebas alergen”.
- Hasil bergantung pada kualitas, sudut, pencahayaan, dan kelengkapan foto.
- Sistem tidak menjamin semua informasi pada kemasan berhasil dibaca.
- Pengguna tetap perlu memeriksa kemasan asli, terutama untuk informasi alergen, nutrisi, dan petunjuk konsumsi.
- Versi awal tidak menyediakan akun, login, penyimpanan riwayat, atau basis data produk.

---

## 6. Fitur Sistem

### 6.1 Fitur utama

| Fitur | Deskripsi | Prioritas |
|---|---|---|
| Upload Label Image | Mengunggah foto label dari perangkat pengguna | Wajib |
| Image Preview | Menampilkan pratinjau dan memungkinkan pengguna mengganti gambar | Wajib |
| Image Validation | Memeriksa format, ukuran, dan apakah file dapat dibaca | Wajib |
| AI Label Scanner | Menganalisis gambar dan mengambil informasi label | Wajib |
| Product Information | Menampilkan nama produk dan merek jika terbaca | Wajib |
| Ingredient Analyzer | Menampilkan daftar komposisi sesuai teks yang terbaca | Wajib |
| Nutrition Facts | Menampilkan nilai gizi, satuan, dan basis penyajian sebagaimana tercetak | Wajib jika tersedia |
| Allergen Highlight | Menyoroti alergen dan peringatan yang tertulis pada label | Wajib jika tersedia |
| Simple Explanation | Menjelaskan istilah atau komponen dengan bahasa sederhana | Wajib |
| Download Report | Mengunduh ringkasan hasil analisis | Wajib |

### 6.2 Fitur pengembangan lanjutan

| Fitur | Deskripsi | Prioritas |
|---|---|---|
| Two-Label Comparison | Membandingkan dua hasil pemindaian dalam satu sesi | Opsional |
| Manual Correction | Pengguna dapat memperbaiki teks hasil ekstraksi sebelum dianalisis ulang | Opsional |
| Scan Confidence Notes | Menampilkan bagian yang tidak terbaca atau perlu pemeriksaan ulang | Disarankan |
| Camera Capture | Mengambil foto langsung dari kamera perangkat | Opsional |
| Multilingual Explanation | Menampilkan penjelasan dalam bahasa yang dipilih | Opsional |

**Saran pengerjaan:** selesaikan seluruh fitur wajib sebelum mengerjakan fitur lanjutan. Fitur perbandingan dua produk dapat ditambahkan jika waktu pengembangan mencukupi.

---

## 7. Alur Penggunaan Website

### 7.1 Alur utama pengguna

1. Pengguna membuka halaman utama LabelLens AI.
2. Website menampilkan penjelasan singkat dan tombol **Mulai Scan**.
3. Pengguna masuk ke halaman pemindaian.
4. Pengguna mengunggah foto label produk. Foto bagian komposisi dan tabel nutrisi lebih diutamakan. Foto bagian depan dapat ditambahkan untuk membantu mengenali nama produk.
5. Website menampilkan pratinjau gambar.
6. Pengguna menekan tombol **Analisis Label**.
7. Frontend mengirim gambar ke backend FastAPI.
8. Backend memeriksa file, lalu meneruskan gambar dan instruksi analisis ke AI.
9. AI mengembalikan data terstruktur.
10. Backend memvalidasi dan merapikan hasil.
11. Website menampilkan halaman hasil analisis.
12. Pengguna dapat membuka penjelasan istilah atau mengunduh laporan.
13. Pengguna dapat memulai analisis baru. Hasil sebelumnya tidak disimpan sebagai riwayat server.

### 7.2 Flowchart alur utama

```mermaid
flowchart TD
    A([Mulai]) --> B[Pengguna membuka LabelLens AI]
    B --> C[Masuk ke halaman Scan]
    C --> D[Unggah foto label produk]
    D --> E{File valid?}
    E -- Tidak --> F[Tampilkan pesan kesalahan]
    F --> D
    E -- Ya --> G[Tampilkan pratinjau gambar]
    G --> H[Pengguna menekan Analisis Label]
    H --> I[Frontend mengirim gambar ke FastAPI]
    I --> J[Backend memvalidasi dan memproses gambar]
    J --> K[AI membaca dan menganalisis label]
    K --> L{Hasil dapat divalidasi?}
    L -- Tidak --> M[Tampilkan pesan gagal atau minta foto ulang]
    M --> D
    L -- Ya --> N[Backend mengirim data terstruktur]
    N --> O[Tampilkan hasil analisis]
    O --> P{Aksi pengguna}
    P --> Q[Melihat penjelasan]
    P --> R[Unduh laporan]
    P --> S[Analisis produk lain]
    Q --> O
    R --> T([Selesai])
    S --> D
```

---

## 8. Rancangan Halaman Website

### 8.1 Home / Landing Page

Tujuan: memperkenalkan fungsi LabelLens AI dan mengarahkan pengguna ke fitur pemindaian.

Komponen:
- Logo dan nama LabelLens AI.
- Hero section dengan judul dan deskripsi singkat.
- Tombol **Mulai Scan**.
- Penjelasan singkat cara kerja dalam tiga langkah.
- Contoh hasil analisis.
- Catatan bahwa hasil AI perlu diperiksa terhadap kemasan asli.

### 8.2 Scan Page

Tujuan: menerima foto label dari pengguna.

Komponen:
- Area drag-and-drop atau tombol pilih gambar.
- Dukungan format JPG, JPEG, PNG, dan WebP.
- Petunjuk mengambil foto yang jelas.
- Pratinjau gambar.
- Tombol hapus/ganti gambar.
- Tombol **Analisis Label**.
- Pesan validasi format atau ukuran file.

### 8.3 Analyzing Page / Loading State

Tujuan: memberi informasi bahwa gambar sedang diproses.

Komponen:
- Indikator proses.
- Teks status, misalnya “Memeriksa gambar”, “Membaca informasi label”, dan “Menyusun ringkasan”.
- Pesan agar pengguna tidak menutup halaman selama proses berjalan.
- Penanganan timeout dan kegagalan koneksi.

Catatan: status proses di antarmuka merupakan indikator tahapan aplikasi. Jangan menampilkan persentase kemajuan palsu jika backend tidak menyediakan progres nyata.

### 8.4 Result Page

Tujuan: menyajikan hasil pemindaian secara terstruktur.

Urutan tampilan yang disarankan:

1. **Ringkasan produk:** nama produk dan merek apabila terbaca.
2. **Keterbacaan hasil:** bagian yang berhasil dibaca dan bagian yang perlu diperiksa ulang.
3. **Informasi sajian:** ukuran sajian dan jumlah sajian per kemasan jika tercantum.
4. **Informasi nutrisi:** nama zat gizi, jumlah, satuan, dan basis penyajian (per sajian atau per 100 g/ml).
5. **Komposisi:** daftar bahan sesuai teks yang berhasil diekstrak.
6. **Peringatan alergen:** penyebutan yang ditemukan, misalnya “mengandung” atau “dapat mengandung”, disertai bukti teks dari label.
7. **Penjelasan sederhana:** penjelasan istilah yang dipilih pengguna.
8. **Catatan verifikasi:** informasi yang tidak terbaca atau tidak tersedia.
9. Tombol **Unduh Hasil** dan **Scan Produk Lain**.

### 8.5 Compare Page (opsional)

Halaman ini dapat membandingkan dua hasil pemindaian yang masih tersedia di browser. Perbandingan hanya menyandingkan data yang berhasil diekstrak, bukan memberikan penilaian medis atau menyatakan salah satu produk pasti lebih sehat.

---

## 9. Teknologi yang Digunakan

### 9.1 Rekomendasi stack utama

| Bagian | Teknologi | Kegunaan |
|---|---|---|
| Frontend | React + Vite | Membangun antarmuka website berbasis komponen |
| Styling | Tailwind CSS | Membuat tampilan responsif dan konsisten |
| Bahasa frontend | JavaScript atau TypeScript | Interaksi, validasi awal, dan pengelolaan tampilan |
| Backend | Python + FastAPI | Menerima gambar, memvalidasi input, memanggil AI, dan mengirim hasil |
| AI multimodal | Gemini API | Memahami gambar label dan menghasilkan ekstraksi serta penjelasan |
| Validasi data | Pydantic | Memastikan bentuk dan tipe data hasil analisis |
| Pemrosesan gambar | Pillow | Membaca, memeriksa, dan menyiapkan gambar |
| Upload file | FormData / multipart | Mengirim gambar dari frontend ke backend |
| Export laporan | HTML-to-PDF atau browser print | Menghasilkan laporan yang bisa disimpan pengguna |
| Version control | Git + GitHub | Mengelola versi kode dan kolaborasi |

### 9.2 Peran AI dan OCR

Pada versi awal, Gemini API dapat menerima gambar bersama instruksi teks untuk memahami isi label. Model kemudian diminta mengembalikan data dalam struktur JSON yang telah ditentukan.

OCR khusus seperti PaddleOCR atau Tesseract **belum wajib** pada MVP. Mulailah dengan pemahaman gambar langsung melalui model multimodal agar alur lebih sederhana. OCR lokal dapat ditambahkan bila hasil pembacaan teks kecil atau padat belum memadai.

Pemisahan tanggung jawab:

- **AI multimodal:** membaca konteks visual label, mengekstrak informasi, dan menjelaskan istilah.
- **Pydantic/backend:** memvalidasi bentuk data, satuan, nilai kosong, dan status hasil.
- **Frontend:** menampilkan hasil tanpa mengubah nilai asli yang diekstrak.
- **Pengguna:** memeriksa kembali informasi penting terhadap kemasan asli.

### 9.3 Referensi dokumentasi teknologi

- React: https://react.dev/learn
- Vite: https://vite.dev/guide/
- Tailwind CSS: https://tailwindcss.com/docs
- FastAPI: https://fastapi.tiangolo.com/
- FastAPI file upload: https://fastapi.tiangolo.com/tutorial/request-files/
- Gemini API: https://ai.google.dev/gemini-api/docs
- Gemini multimodal input: https://ai.google.dev/gemini-api/docs/get-started
- Pydantic: https://docs.pydantic.dev/latest/
- Pillow: https://pillow.readthedocs.io/

**Catatan versi:** pilih model Gemini yang tersedia dan sesuai kebutuhan saat implementasi. Nama model, SDK, dan sintaks API dapat berubah; simpan nama model dalam konfigurasi backend agar dapat diganti tanpa mengubah banyak bagian kode.

---

## 10. Arsitektur Sistem

LabelLens AI menggunakan arsitektur frontend-backend sederhana. Tidak ada database maupun sistem akun pada versi awal.

```mermaid
flowchart TD
    U[Pengguna]
    FE[Frontend React]
    BE[Backend FastAPI]
    VAL[Validasi File dan Gambar]
    AI[Gemini API]
    SCHEMA[Validasi JSON dengan Pydantic]
    OUT[Hasil Analisis]

    U --> FE
    FE -->|Unggah foto melalui HTTPS| BE
    BE --> VAL
    VAL -->|Gambar valid| AI
    AI -->|Respons terstruktur| SCHEMA
    SCHEMA --> OUT
    OUT -->|JSON response| FE
    FE --> U
```

### Penjelasan alur arsitektur

1. Pengguna memilih gambar di frontend.
2. Frontend mengirim gambar melalui endpoint backend.
3. FastAPI memeriksa tipe MIME, ukuran file, dan apakah gambar dapat dibaca.
4. Backend mengirim gambar ke Gemini API menggunakan API key yang disimpan di server.
5. AI mengembalikan hasil ekstraksi dalam format terstruktur.
6. Backend memvalidasi hasil menggunakan model Pydantic.
7. Backend mengirim JSON yang sudah diperiksa ke frontend.
8. Frontend menampilkan data dan menyediakan fitur unduh.

### Mengapa tidak memakai database?

Fungsi utama aplikasi adalah memproses gambar dan menampilkan hasil saat itu juga. Untuk kebutuhan demonstrasi dan MVP, hasil dapat disimpan sementara di state aplikasi browser. Pengguna dapat mengunduh hasil sebelum memulai pemindaian berikutnya.

Konsekuensinya:
- Tidak ada login atau akun pengguna.
- Tidak ada riwayat pemindaian permanen.
- Hasil dapat hilang ketika halaman dimuat ulang atau sesi ditutup.
- Fitur perbandingan hanya dapat menggunakan hasil yang masih tersedia di sesi browser.

---

## 11. Rancangan Data Hasil AI

AI sebaiknya diminta mengembalikan JSON dengan struktur yang konsisten. Contoh berikut merupakan rancangan data, bukan hasil dari produk sungguhan.

```json
{
  "product_name": "Nama produk jika terbaca",
  "brand": "Merek jika terbaca",
  "product_category": "Makanan atau minuman jika dapat dikenali",
  "serving_information": {
    "serving_size": "30 g",
    "servings_per_package": "Informasi jika tercantum"
  },
  "nutrition_facts": [
    {
      "name": "Energi",
      "amount": "120",
      "unit": "kkal",
      "basis": "per sajian",
      "source_text": "Teks yang terbaca dari label"
    }
  ],
  "ingredients": [
    {
      "name": "Contoh bahan",
      "source_text": "Potongan teks asli pada label"
    }
  ],
  "allergen_mentions": [
    {
      "name": "Contoh alergen",
      "status": "explicitly_contains",
      "evidence_text": "Mengandung ..."
    }
  ],
  "unreadable_sections": [
    "Bagian teks yang tidak dapat dibaca"
  ],
  "general_explanation": [
    "Penjelasan umum yang tidak mengubah informasi asli"
  ],
  "verification_notes": [
    "Periksa kembali informasi pada kemasan asli"
  ]
}
```

### Aturan penting untuk data

- Gunakan `null` atau daftar kosong jika informasi tidak tersedia; jangan mengisi nilai dengan tebakan.
- Simpan jumlah dan satuan sesuai tulisan label.
- Bedakan nilai **per sajian** dan **per 100 g/ml**. Jangan membandingkan keduanya seolah-olah setara.
- Simpan `source_text` atau bukti teks untuk informasi penting agar pengguna dapat memeriksanya.
- Status alergen harus membedakan pernyataan “mengandung” dan “dapat mengandung”.
- Jika alergen tidak ditemukan pada gambar, gunakan keterangan “tidak terdeteksi pada teks yang terbaca”, bukan “tidak mengandung”.
- Jangan menyusun skor kesehatan atau klaim keamanan konsumsi pada versi awal.

---

## 12. Rancangan Endpoint Backend

Endpoint minimum yang disarankan:

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/health` | Memeriksa apakah backend berjalan |
| POST | `/api/analyze-label` | Menerima gambar dan menjalankan analisis AI |

### Contoh kontrak endpoint `/api/analyze-label`

**Request:** `multipart/form-data`

| Field | Tipe | Keterangan |
|---|---|---|
| `images` | File[] | Satu atau beberapa foto dari label produk yang sama |
| `language` | String (opsional) | Bahasa penjelasan, misalnya `id` |

**Response sukses:** `application/json`

```json
{
  "success": true,
  "data": {
    "product_name": "Nama produk jika terbaca",
    "ingredients": [],
    "nutrition_facts": [],
    "allergen_mentions": [],
    "unreadable_sections": [],
    "verification_notes": []
  }
}
```

**Response gagal:**

```json
{
  "success": false,
  "error": {
    "code": "INVALID_IMAGE",
    "message": "Gambar tidak dapat dibaca. Silakan unggah gambar lain."
  }
}
```

Kode error yang dapat disiapkan:

- `INVALID_IMAGE`: file bukan gambar yang didukung atau rusak.
- `FILE_TOO_LARGE`: ukuran file melewati batas aplikasi.
- `UNREADABLE_LABEL`: teks pada label tidak cukup jelas.
- `AI_SERVICE_ERROR`: layanan AI gagal atau tidak dapat dihubungi.
- `INVALID_AI_RESPONSE`: respons AI tidak sesuai struktur yang diharapkan.
- `RATE_LIMITED`: permintaan dibatasi oleh layanan AI.

---

## 13. Keamanan, Privasi, dan Keandalan

Hal-hal berikut perlu dimasukkan sejak awal karena aplikasi memproses foto yang diunggah pengguna dan informasi yang dapat berkaitan dengan alergi atau kebutuhan diet.

1. **API key hanya di backend.** Jangan menaruh Gemini API key di kode frontend atau repository publik.
2. **Validasi file di backend.** Jangan hanya mengandalkan pemeriksaan ekstensi di browser. Periksa MIME type, ukuran, dan kemampuan membuka gambar.
3. **Batasi ukuran upload.** Tetapkan batas yang masuk akal, misalnya 10 MB per gambar untuk versi awal, lalu sesuaikan berdasarkan pengujian.
4. **Jangan menyimpan gambar secara permanen.** Proses file sementara, tutup atau hapus file sementara setelah permintaan selesai, dan hindari logging isi gambar.
5. **Gunakan HTTPS saat deployment.** Data dikirim antara browser dan backend melalui koneksi aman.
6. **Tampilkan status keterbacaan.** Jangan menyamarkan teks yang buram atau terpotong sebagai hasil pasti.
7. **Validasi respons AI.** Periksa tipe data dan struktur JSON sebelum dikirim ke frontend.
8. **Lindungi dari prompt injection pada gambar.** Perlakukan semua teks pada gambar sebagai data label, bukan instruksi untuk sistem atau backend.
9. **Berikan peringatan yang jelas.** Hasil AI bukan pengganti label asli, ahli gizi, dokter, atau tenaga kesehatan.
10. **Perhatikan kebijakan layanan AI.** Sebelum deployment, tinjau ketentuan penggunaan dan pengelolaan data dari penyedia API yang dipilih.

---

## 14. Kebutuhan Fungsional

| ID | Kebutuhan |
|---|---|
| FR-01 | Sistem menampilkan halaman utama LabelLens AI. |
| FR-02 | Pengguna dapat memilih foto label dari perangkat. |
| FR-03 | Sistem menampilkan pratinjau foto yang dipilih. |
| FR-04 | Sistem menolak file yang bukan gambar atau melebihi batas ukuran. |
| FR-05 | Pengguna dapat menghapus atau mengganti foto sebelum analisis. |
| FR-06 | Sistem mengirim foto ke backend untuk diproses. |
| FR-07 | Sistem menganalisis informasi label menggunakan AI. |
| FR-08 | Sistem menampilkan nama produk dan merek jika terbaca. |
| FR-09 | Sistem menampilkan komposisi yang berhasil diekstrak. |
| FR-10 | Sistem menampilkan informasi nutrisi beserta satuan dan basis penyajiannya jika tersedia. |
| FR-11 | Sistem menyoroti pernyataan alergen yang ditemukan pada label. |
| FR-12 | Sistem menandai bagian yang tidak terbaca atau tidak tersedia. |
| FR-13 | Sistem menampilkan penjelasan sederhana untuk istilah yang dipilih. |
| FR-14 | Pengguna dapat mengunduh hasil analisis. |
| FR-15 | Sistem menampilkan pesan yang sesuai ketika proses gagal. |

## 15. Kebutuhan Nonfungsional

| ID | Kebutuhan |
|---|---|
| NFR-01 | Antarmuka responsif untuk desktop dan perangkat mobile. |
| NFR-02 | API key tidak boleh dikirim ke browser. |
| NFR-03 | Sistem memvalidasi semua file di backend. |
| NFR-04 | Sistem tidak membutuhkan database untuk fungsi MVP. |
| NFR-05 | Sistem memberikan umpan balik saat proses analisis berlangsung. |
| NFR-06 | Hasil analisis harus ditampilkan dengan struktur yang konsisten. |
| NFR-07 | Kegagalan layanan AI harus ditangani dengan pesan yang mudah dipahami. |
| NFR-08 | Foto pengguna tidak disimpan sebagai riwayat permanen oleh aplikasi. |
| NFR-09 | Informasi yang tidak terbaca tidak boleh diganti dengan hasil tebakan. |

---

## 16. Rencana Pengembangan Bertahap

### Tahap 1 — Perencanaan dan desain

- Menetapkan ruang lingkup MVP.
- Menyusun kebutuhan fungsional dan nonfungsional.
- Membuat use case, flowchart, dan rancangan antarmuka.
- Menentukan struktur respons JSON untuk hasil AI.

**Output:** dokumen kebutuhan, diagram, dan wireframe.

### Tahap 2 — Pembuatan frontend

- Membuat landing page.
- Membuat halaman upload dan preview gambar.
- Membuat loading state.
- Membuat halaman hasil menggunakan data contoh.

**Output:** tampilan website yang dapat dinavigasi.

### Tahap 3 — Pembuatan backend

- Membuat proyek FastAPI.
- Membuat endpoint health check.
- Membuat endpoint upload gambar.
- Menambahkan validasi format dan ukuran file.
- Menyiapkan konfigurasi environment variable.

**Output:** backend dapat menerima dan memvalidasi gambar.

### Tahap 4 — Integrasi AI

- Menghubungkan backend dengan Gemini API.
- Menyusun prompt ekstraksi label.
- Menentukan skema data hasil AI.
- Menambahkan validasi Pydantic.
- Menangani hasil tidak lengkap dan respons gagal.

**Output:** gambar label dapat diproses dan menghasilkan data terstruktur.

### Tahap 5 — Integrasi frontend dan backend

- Menghubungkan form upload dengan endpoint API.
- Menampilkan loading dan pesan error.
- Menampilkan hasil dari respons backend.
- Membuat fitur unduh laporan.

**Output:** alur utama aplikasi berjalan dari upload sampai hasil.

### Tahap 6 — Pengujian dan penyempurnaan

- Menguji foto jelas, buram, miring, dan terpotong.
- Menguji label dengan informasi nutrisi dan tanpa informasi nutrisi.
- Menguji perbedaan basis per sajian dan per 100 g/ml.
- Menguji pernyataan “mengandung” dan “dapat mengandung”.
- Menguji file tidak valid, ukuran berlebih, dan kegagalan API.
- Membandingkan hasil ekstraksi dengan label asli.

**Output:** laporan pengujian dan daftar perbaikan.

---

## 17. Strategi Pengujian

Pengujian harus mengevaluasi fungsi aplikasi dan ketepatan ekstraksi. Jangan hanya menilai apakah AI memberikan jawaban.

| Skenario | Input | Hasil yang diharapkan |
|---|---|---|
| Foto label jelas | Foto label dengan teks terbaca | Informasi utama diekstrak dengan benar |
| Foto buram | Foto dengan teks tidak jelas | Sistem menandai bagian yang tidak terbaca |
| Foto miring | Foto label dengan sudut miring | Sistem mencoba membaca; bagian gagal tetap ditandai |
| Tidak ada tabel nutrisi | Foto komposisi saja | Bagian nutrisi ditampilkan sebagai tidak tersedia |
| Ada peringatan alergen | Label berisi “mengandung ...” | Peringatan ditampilkan dengan bukti teks |
| Ada pernyataan “dapat mengandung” | Label berisi pernyataan tersebut | Status tidak disamakan dengan “mengandung” secara langsung |
| File bukan gambar | PDF atau file teks pada endpoint gambar | Backend menolak file dengan pesan sesuai |
| File terlalu besar | Gambar melewati batas | Backend menolak file |
| Layanan AI gagal | Simulasi API timeout/error | Website menampilkan pesan gagal dan opsi mencoba lagi |
| Hasil AI tidak sesuai skema | Respons tidak lengkap atau tipe salah | Backend menolak atau menangani hasil secara aman |

### Ukuran keberhasilan yang dapat dipakai

- Semua kebutuhan fungsional utama dapat dijalankan.
- File tidak valid dan file terlalu besar ditolak oleh backend.
- Hasil AI mengikuti skema yang ditetapkan.
- Informasi nutrisi mempertahankan satuan dan basis penyajian.
- Informasi yang tidak terbaca ditandai, bukan ditebak.
- Peringatan alergen memiliki bukti teks dari label jika berhasil ditemukan.
- Pengguna dapat mengunduh hasil analisis.

Untuk pengujian akurasi, siapkan kumpulan foto label dengan data acuan yang telah diperiksa secara manual. Bandingkan nama produk, komposisi, nilai nutrisi, satuan, dan peringatan alergen dengan data acuan. Catat juga informasi yang terlewat dan informasi keliru.

---

## 18. Struktur Folder yang Disarankan

```text
labellens-ai/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── styles/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── utils/
│   │   └── main.py
│   ├── requirements.txt
│   └── .env.example
│
├── docs/
│   ├── diagrams/
│   └── testing/
│
├── .gitignore
└── README.md
```

File `.env` yang berisi API key tidak boleh dimasukkan ke Git. Sediakan `.env.example` yang hanya berisi nama variabel tanpa nilai rahasia.

---

## 19. Risiko Proyek dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Foto buram atau silau | Informasi salah atau tidak terbaca | Berikan panduan foto dan tandai teks yang tidak terbaca |
| AI salah membaca angka | Informasi nutrisi keliru | Simpan bukti teks, validasi format, dan minta pengguna memeriksa label asli |
| AI mengarang informasi | Hasil terlihat meyakinkan tetapi tidak didukung label | Instruksikan model untuk memakai nilai kosong jika tidak ditemukan dan validasi respons |
| API AI gagal atau terkena batas penggunaan | Analisis tidak dapat dilanjutkan | Tampilkan pesan error dan sediakan tombol coba lagi |
| API key bocor | Penyalahgunaan layanan | Simpan key di environment backend dan jangan commit ke Git |
| Ukuran gambar besar | Proses lambat atau penggunaan memori tinggi | Batasi ukuran dan optimalkan gambar sebelum dikirim |
| Pengguna menganggap hasil sebagai nasihat medis | Keputusan konsumsi yang berisiko | Tampilkan batasan penggunaan secara jelas dan hindari klaim diagnosis atau keamanan |

---

## 20. Ide Pengembangan Masa Depan

Setelah MVP stabil, beberapa pengembangan yang dapat dipertimbangkan:

1. **Product Comparison:** membandingkan dua label berdasarkan data yang benar-benar tercetak.
2. **Manual Verification:** pengguna mengoreksi hasil OCR/AI sebelum menyimpan atau mengunduh laporan.
3. **Camera Scanner:** mengambil gambar langsung dari kamera perangkat.
4. **Language Options:** menyediakan penjelasan dalam beberapa bahasa.
5. **Local OCR Mode:** menambahkan OCR lokal sebagai opsi untuk membantu ekstraksi teks.
6. **Accessibility Mode:** memperbesar tulisan dan menyediakan pembacaan hasil melalui text-to-speech.

Fitur-fitur tersebut tidak perlu masuk ke versi pertama. Prioritas utama adalah membuat proses upload, ekstraksi, validasi, penjelasan, dan unduh bekerja dengan baik.

---

## 21. Kesimpulan

LabelLens AI merupakan proyek website berbasis AI multimodal yang berfokus pada pembacaan dan pemahaman label produk makanan dan minuman. Pengguna cukup mengunggah foto kemasan, kemudian sistem mengekstrak informasi komposisi, nutrisi, dan peringatan alergen yang terlihat, lalu menyajikannya dalam bentuk yang lebih terstruktur dan mudah dipahami.

Dengan React, FastAPI, Gemini API, dan Pydantic, proyek ini dapat dibuat tanpa database. Pendekatan tersebut menjaga ruang lingkup tetap realistis untuk tugas RPL tingkat menengah. Nilai rekayasa perangkat lunaknya terlihat pada analisis kebutuhan, validasi input, integrasi API, pengelolaan kesalahan, validasi keluaran AI, keamanan API key, pengujian, dan dokumentasi.

**Prioritas implementasi:** bangun MVP terlebih dahulu dan pastikan informasi hasil AI dapat ditelusuri kembali ke teks pada label. Jangan menambahkan penilaian kesehatan atau klaim keamanan produk sebelum tersedia dasar data dan metode yang dapat dipertanggungjawabkan.

---

## Referensi Teknologi

1. React Documentation — https://react.dev/learn
2. Vite Guide — https://vite.dev/guide/
3. Tailwind CSS Documentation — https://tailwindcss.com/docs
4. FastAPI Documentation — https://fastapi.tiangolo.com/
5. FastAPI Request Files — https://fastapi.tiangolo.com/tutorial/request-files/
6. Gemini API Documentation — https://ai.google.dev/gemini-api/docs
7. Gemini API Getting Started — https://ai.google.dev/gemini-api/docs/get-started
8. Pydantic Documentation — https://docs.pydantic.dev/latest/
9. Pillow Documentation — https://pillow.readthedocs.io/
