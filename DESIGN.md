# DESIGN.md: LabelLens AI Design System

Sumber kebenaran arah visual untuk **LabelLens AI** (Smart Product Label Analyzer).
Disusun berdasarkan sintesis `nextlevelbuilder/ui-ux-pro-max-skill`, filter kualitas `miqdadbadjuber/anti-slop` (40 aturan, Liveliness Toolkit, Delivery Gate), dan adaptasi referensi `https://uupm.cc/demo/restaurant-food` (La Maison).

**Design Read:**
`Reading this as: Aplikasi utilitas pembaca label pangan kemasan untuk konsumen umum, bergaya Warm Editorial Minimalism (adaptasi uupm.cc/demo/restaurant-food), dial ENERGY 2 / RHYTHM 2 / MOTION 1.`

---

## 1. Arsitektur Token 3-Lapis (Primitive -> Semantic -> Component)

Semua komponen UI WAJIB merujuk token CSS (`var(--...)`) dan tidak boleh menuliskan nilai hex mentah berulang di dalam komponen.

```css
:root {
  /* Lapisan 1: Primitive */
  --p-paper-50: #FFFBF7;
  --p-paper-100: #F5EFEA;
  --p-paper-200: #E7DFD8;
  --p-white: #FFFFFF;
  --p-ink-900: #1C1917;
  --p-ink-600: #57534E;
  --p-terracotta-700: #C2410C;
  --p-terracotta-800: #9A3412;
  --p-terracotta-200: #E5B4A0;
  --p-terracotta-50: #FFF2EC;
  --p-herb-700: #2F5D3A;
  --p-herb-200: #B9D4BE;
  --p-herb-50: #EDF4EE;
  --p-red-700: #B91C1C;
  --p-red-200: #FECACA;
  --p-red-50: #FEF2F2;
  --p-amber-700: #A16207;
  --p-amber-200: #FDE68A;
  --p-amber-50: #FEFCE8;

  /* Lapisan 2: Semantic */
  --bg-canvas: var(--p-paper-50);
  --bg-surface: var(--p-white);
  --bg-muted: var(--p-paper-100);
  --bg-header: rgba(255, 251, 247, 0.96);
  --border-subtle: var(--p-paper-200);
  --border-brand: var(--p-terracotta-200);
  --border-herb: var(--p-herb-200);
  --border-allergen: var(--p-red-200);
  --border-caution: var(--p-amber-200);
  --text-primary: var(--p-ink-900);
  --text-secondary: var(--p-ink-600);

  --brand-primary: var(--p-terracotta-700);
  --brand-primary-hover: var(--p-terracotta-800);
  --brand-primary-soft: var(--p-terracotta-50);
  --brand-accent: var(--p-herb-700);
  --brand-accent-soft: var(--p-herb-50);

  --status-allergen: var(--p-red-700);
  --status-allergen-soft: var(--p-red-50);
  --status-caution: var(--p-amber-700);
  --status-caution-soft: var(--p-amber-50);

  /* Lapisan 3: Component */
  --card-bg: var(--bg-surface);
  --card-border: var(--border-subtle);
  --btn-primary-bg: var(--brand-primary);
  --btn-primary-bg-hover: var(--brand-primary-hover);
  --btn-primary-fg: var(--p-white);
  --focus-ring: var(--brand-primary);
}
```

### Standar Kontras (WCAG AA/AAA & Anti-Slop R-25)
- Teks normal wajib memiliki kontras mentah >= 4.5:1 (terverifikasi via `contrast-check.py`: `#1C1917` di atas `#FFFBF7` = `16.98:1`; `#57534E` di atas `#FFFBF7` = `7.41:1`; `#FFFFFF` di atas `#C2410C` = `5.18:1`; `#FFFFFF` di atas `#2F5D3A` = `7.64:1`; `#B91C1C` di atas `#FEF2F2` = `5.91:1`; `#FFFFFF` di atas `#B91C1C` = `6.47:1`; `#A16207` di atas `#FEFCE8` = `4.76:1`; `#FFFFFF` di atas `#A16207` = `4.92:1`).
- Teks besar, ikon fungsional, dan batas input minimal 3:1.

---

## 2. Tipografi (Restaurant Menu Pairing)

- **Display / Heading:** `Playfair Display` (bobot 400, 700, fallback `Georgia, serif`).
- **Body / UI / Tabel Nilai Gizi:** `Karla` (bobot 400, 500, 600, 700, fallback `system-ui, sans-serif`).
- **Angka Nutrisi:** Wajib memakai `font-variant-numeric: tabular-nums` agar satuan dan digit sejajar vertikal seperti daftar menu kuliner.
- **Ukuran Dasar:** Body minimal `16px` (`line-height: 1.5`), judul menggunakan `clamp()` agar proporsional dari `375px` hingga `1440px`.

---

## 3. Aturan Cross-Platform & Anti-Bug Layout

1. **3 State Responsif Nyata (Anti-Slop R-03):** Diuji pada Mobile (`375x812`), Tablet (`768x1024`), dan Desktop (`1440x900`).
2. **Nol Horizontal Overflow:** `overflow-x: clip` pada root, `max-width: 100%` pada media, `min-width: 0` pada semua anak flex/grid, dan `overflow-wrap: break-word` untuk nama bahan/kimia panjang.
3. **Tanpa `100vh` Kaku:** Gunakan `height: auto` atau `min-height: 100dvh` agar aman terhadap address bar mobile.
4. **Target Sentuh >= 44x44px:** Semua tombol, tab, chip interaktif, dan tombol tutup memiliki ukuran minimum `44px` dengan jarak >= `8px`.
5. **Interaksi Setara Sentuh & Keyboard:** Penjelasan istilah dibuka lewat klik/tap dan keyboard (`Enter`/`Space`/`Escape`), tidak hanya `hover`.
6. **Gerakan Tenang (MOTION 1):** Transisi 150-250ms, nol animasi pulse/bounce/float tanpa henti, hormati `prefers-reduced-motion: reduce`.

---

## 4. Aturan Anti-Slop Khusus UI & Copywriting

- **R-02:** Dilarang menggunakan karakter em dash (`—`) di seluruh teks antarmuka. Gunakan koma, titik, titik dua, atau tanda kurung.
- **R-04:** Nol emoji pada judul, tombol, atau daftar. Gunakan ikon SVG garis bersih. Nol ikon sparkle/robot/tongkat sihir.
- **R-09:** Nol eyebrow pill badge dekoratif di atas `<h1>` dan nol badge "AI Powered".
- **R-17 / R-18:** Nol angka statistik fiktif dan nol testimoni palsu. Semua data contoh diberi tanda `[CONTOH]` secara jujur.
- **R-24 / R-26:** Setiap kontrol dan tautan navigasi memiliki fungsi nyata.
- **R-27:** Setiap area data memiliki Empty State, Loading State bertahap (tanpa persentase palsu), dan Error State dengan aksi coba lagi.
