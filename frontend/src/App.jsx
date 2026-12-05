import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Columns2,
  Download,
  Eye,
  FileImage,
  HelpCircle,
  Info,
  Menu,
  Printer,
  RefreshCw,
  ScanLine,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  MAX_FILES,
  MAX_FILE_SIZE_MB,
  analyzeLabelImages,
  validateImageFiles,
} from './services/api';
import { SAMPLE_ANALYSES } from './data/sampleAnalyses';

const LOADING_STEPS = [
  'Memeriksa format, ukuran, dan keterbacaan gambar',
  'Membaca komposisi, nilai gizi, dan peringatan alergen pada label',
  'Menyusun ringkasan terstruktur dan catatan verifikasi',
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPrintableReportHtml(result) {
  const nutritionRows =
    result.nutrition_facts.length > 0
      ? result.nutrition_facts
          .map(
            (n) => `<tr>
              <td>${escapeHtml(n.name)}</td>
              <td style="text-align:right;font-variant-numeric:tabular-nums;">${escapeHtml(n.amount ?? '-')} ${escapeHtml(n.unit ?? '')}</td>
              <td>${escapeHtml(n.basis)}</td>
              <td style="color:#57534E;font-size:12px;">${escapeHtml(n.source_text)}</td>
            </tr>`
          )
          .join('')
      : `<tr><td colspan="4">Informasi nilai gizi tidak tersedia pada foto yang diunggah.</td></tr>`;

  const allergenRows =
    result.allergen_mentions.length > 0
      ? result.allergen_mentions
          .map((a) => {
            const label =
              a.status === 'explicitly_contains'
                ? 'Mengandung'
                : a.status === 'may_contain'
                ? 'Dapat mengandung'
                : 'Tidak terdeteksi pada teks yang terbaca';
            return `<li><strong>${escapeHtml(a.name)}</strong> (${label}): ${escapeHtml(a.evidence_text)}</li>`;
          })
          .join('')
      : '<li>Tidak terdeteksi pada teks yang terbaca. Periksa kemasan asli secara langsung.</li>';

  const ingredientList =
    result.ingredients.length > 0
      ? result.ingredients.map((i) => escapeHtml(i.name)).join(', ')
      : 'Daftar komposisi tidak terbaca pada foto.';

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Laporan LabelLens AI: ${escapeHtml(result.product_name || 'Produk')}</title>
  <style>
    body { font-family: system-ui, sans-serif; color: #1C1917; max-width: 820px; margin: 32px auto; padding: 0 20px; line-height: 1.5; }
    h1 { font-family: Georgia, serif; margin-bottom: 4px; }
    h2 { font-family: Georgia, serif; border-bottom: 1px solid #E7DFD8; padding-bottom: 6px; margin-top: 24px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border-bottom: 1px solid #E7DFD8; padding: 8px 6px; text-align: left; vertical-align: top; }
    th { background: #F5EFEA; font-size: 13px; }
    .notice { background: #FEFCE8; border: 1px solid #A16207; padding: 12px 14px; border-radius: 8px; margin-top: 20px; font-size: 13px; }
  </style>
</head>
<body>
  <h1>${escapeHtml(result.product_name || 'Nama produk tidak terbaca')}</h1>
  <p style="color:#57534E;margin-top:0;">Merek: ${escapeHtml(result.brand || 'Tidak terbaca')} | Kategori: ${escapeHtml(result.product_category || 'Tidak terbaca')}</p>
  <p><strong>Ukuran sajian:</strong> ${escapeHtml(result.serving_information?.serving_size || 'Tidak tercantum')} | <strong>Sajian per kemasan:</strong> ${escapeHtml(result.serving_information?.servings_per_package || 'Tidak tercantum')}</p>
  <h2>Informasi Nilai Gizi</h2>
  <table><thead><tr><th>Zat Gizi</th><th style="text-align:right;">Jumlah</th><th>Basis</th><th>Bukti Teks Label</th></tr></thead><tbody>${nutritionRows}</tbody></table>
  <h2>Komposisi</h2>
  <p>${ingredientList}</p>
  <h2>Peringatan Alergen</h2>
  <ul>${allergenRows}</ul>
  <h2>Catatan Keterbacaan & Verifikasi</h2>
  <ul>${[...(result.unreadable_sections || []), ...(result.verification_notes || [])].map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>
  <div class="notice"><strong>Catatan Penting:</strong> Laporan ini dihasilkan oleh LabelLens AI sebagai alat bantu membaca label kemasan, bukan saran medis atau penentu keamanan konsumsi. Selalu periksa kemasan asli produk.</div>
</body>
</html>`;
}

export default function App() {
  const [view, setView] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [language, setLanguage] = useState('id');
  const [uploadErrors, setUploadErrors] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  const [loadingStep, setLoadingStep] = useState(0);
  const [apiError, setApiError] = useState(null);
  const [activeResult, setActiveResult] = useState(SAMPLE_ANALYSES[0]);
  const [sessionHistory, setSessionHistory] = useState(SAMPLE_ANALYSES);

  const [basisFilter, setBasisFilter] = useState('all');
  const [expandedSources, setExpandedSources] = useState({});
  const [selectedTerm, setSelectedTerm] = useState(null);

  const [compareLeftId, setCompareLeftId] = useState(SAMPLE_ANALYSES[0].id);
  const [compareRightId, setCompareRightId] = useState(SAMPLE_ANALYSES[1].id);
  const [toastMsg, setToastMsg] = useState('');

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  };

  const navigateTo = (nextView) => {
    setView(nextView);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddFiles = (incomingList) => {
    const incoming = Array.from(incomingList || []);
    const { valid, errors } = validateImageFiles([...selectedFiles, ...incoming]);
    setUploadErrors(errors);
    if (valid.length > 0) {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
      const nextPreviews = valid.map((file, idx) => ({
        id: `${file.name}-${file.size}-${idx}`,
        name: file.name,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        url: URL.createObjectURL(file),
      }));
      setSelectedFiles(valid);
      setPreviews(nextPreviews);
      setApiError(null);
    }
  };

  const handleRemoveFile = (index) => {
    const nextFiles = selectedFiles.filter((_, idx) => idx !== index);
    const removed = previews[index];
    if (removed) URL.revokeObjectURL(removed.url);
    setSelectedFiles(nextFiles);
    setPreviews(previews.filter((_, idx) => idx !== index));
    setUploadErrors([]);
  };

  const handleClearFiles = () => {
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    setSelectedFiles([]);
    setPreviews([]);
    setUploadErrors([]);
    setApiError(null);
  };

  const handleAnalyze = async () => {
    if (selectedFiles.length === 0) {
      setUploadErrors(['Unggah minimal satu foto label produk terlebih dahulu.']);
      return;
    }
    setApiError(null);
    setLoadingStep(0);
    navigateTo('analyzing');

    const stepTimer1 = setTimeout(() => setLoadingStep(1), 900);
    const stepTimer2 = setTimeout(() => setLoadingStep(2), 2100);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const data = await analyzeLabelImages(selectedFiles, language, controller.signal);
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);

      const wrapped = {
        ...data,
        id: `scan-${Date.now()}`,
        badge: 'Hasil Pemindaian Sesi Ini',
      };
      setActiveResult(wrapped);
      setSessionHistory((prev) => [wrapped, ...prev]);
      setCompareLeftId(wrapped.id);
      setBasisFilter('all');
      setExpandedSources({});
      setSelectedTerm(wrapped.term_explanations?.[0] || null);
      navigateTo('result');
    } catch (err) {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      setApiError(err?.message || 'Gagal menganalisis foto label. Silakan coba lagi.');
      navigateTo('scan');
    } finally {
      abortRef.current = null;
    }
  };

  const handleCancelAnalysis = () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    navigateTo('scan');
  };

  const handleOpenSample = (sample) => {
    setActiveResult(sample);
    setBasisFilter('all');
    setExpandedSources({});
    setSelectedTerm(sample.term_explanations?.[0] || null);
    navigateTo('result');
  };

  const handleDownloadReport = () => {
    if (!activeResult) return;
    const html = buildPrintableReportHtml(activeResult);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (activeResult.product_name || 'label-produk')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `labellens-${safeName}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Laporan ringkasan berhasil diunduh.');
  };

  const uniqueBases = useMemo(() => {
    const set = new Set((activeResult?.nutrition_facts || []).map((n) => n.basis));
    return ['all', ...Array.from(set)];
  }, [activeResult]);

  const filteredNutrition = useMemo(() => {
    const items = activeResult?.nutrition_facts || [];
    if (basisFilter === 'all') return items;
    return items.filter((item) => item.basis === basisFilter);
  }, [activeResult, basisFilter]);

  const compareLeft = sessionHistory.find((i) => i.id === compareLeftId) || sessionHistory[0];
  const compareRight = sessionHistory.find((i) => i.id === compareRightId) || sessionHistory[1] || sessionHistory[0];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-canvas text-ink">
      {/* Header Navigation */}
      <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-subtle no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 min-h-[44px] text-left cursor-pointer"
          >
            <span className="w-9 h-9 rounded-lg bg-brand text-white flex items-center justify-center shrink-0">
              <ScanLine className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-ink">
              LabelLens AI
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1" aria-label="Navigasi utama">
            {[
              { id: 'home', label: 'Beranda' },
              { id: 'result', label: 'Contoh Hasil' },
              { id: 'compare', label: 'Bandingkan' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`px-4 min-h-[44px] rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  view === item.id
                    ? 'bg-muted text-ink font-semibold'
                    : 'text-ink-secondary hover:text-ink hover:bg-muted/70'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigateTo('scan')}
              className="ml-2 px-5 min-h-[44px] rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Mulai Scan
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center gap-2 px-3 min-h-[44px] rounded-lg border border-subtle bg-surface text-sm font-medium text-ink cursor-pointer"
            aria-expanded={mobileMenuOpen}
            aria-label="Buka menu navigasi"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span>Menu</span>
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-subtle bg-surface px-4 py-3 space-y-1.5">
            {[
              { id: 'home', label: 'Beranda' },
              { id: 'scan', label: 'Mulai Scan Label' },
              { id: 'result', label: 'Lihat Hasil Analisis' },
              { id: 'compare', label: 'Bandingkan Dua Label' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full text-left px-4 min-h-[44px] rounded-lg text-base font-medium cursor-pointer ${
                  view === item.id ? 'bg-brand text-white' : 'text-ink hover:bg-muted'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'home' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-14 sm:space-y-20">
            {/* Split Hero */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 min-w-0 space-y-6">
                <h1
                  className="font-display font-bold text-ink leading-tight tracking-tight"
                  style={{ fontSize: 'clamp(2rem, 4.5vw, 3.35rem)' }}
                >
                  Baca label kemasan produk tanpa menebak isi di baliknya.
                </h1>
                <p className="text-base sm:text-lg text-ink-secondary max-w-2xl leading-relaxed">
                  Unggah foto komposisi dan tabel informasi nilai gizi. LabelLens AI menyusun data
                  nutrisi, menyoroti peringatan alergen beserta bukti teksnya, dan menjelaskan
                  istilah teknis dalam bahasa yang mudah dipahami.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => navigateTo('scan')}
                    className="inline-flex items-center justify-center gap-2 px-6 min-h-[48px] rounded-lg bg-brand hover:bg-brand-hover text-white font-semibold transition-colors cursor-pointer"
                  >
                    <ScanLine className="w-5 h-5" aria-hidden="true" />
                    <span>Mulai Scan Label</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenSample(SAMPLE_ANALYSES[0])}
                    className="inline-flex items-center justify-center gap-2 px-6 min-h-[48px] rounded-lg border border-subtle bg-surface hover:bg-muted text-ink font-semibold transition-colors cursor-pointer"
                  >
                    <Eye className="w-5 h-5" aria-hidden="true" />
                    <span>Lihat Contoh Hasil</span>
                  </button>
                </div>
                <p className="text-sm text-ink-secondary pt-1">
                  Tanpa akun dan tanpa database. Foto diproses untuk sesi berjalan dan tidak disimpan
                  sebagai riwayat di server.
                </p>
              </div>

              {/* Preview Card */}
              <div className="lg:col-span-5 min-w-0">
                <div className="bg-surface border border-subtle rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3 border-b border-subtle pb-4">
                    <div className="min-w-0">
                      <span className="inline-block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                        [CONTOH] Pratinjau Ekstraksi
                      </span>
                      <h2 className="font-display text-xl font-bold text-ink mt-1 break-words">
                        {SAMPLE_ANALYSES[0].product_name}
                      </h2>
                      <p className="text-sm text-ink-secondary">
                        {SAMPLE_ANALYSES[0].brand} ({SAMPLE_ANALYSES[0].serving_information.serving_size})
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {SAMPLE_ANALYSES[0].nutrition_facts.slice(0, 4).map((item) => (
                      <div
                        key={`${item.name}-${item.basis}`}
                        className="flex items-baseline justify-between gap-3 text-sm border-b border-subtle/60 pb-2 last:border-b-0 last:pb-0"
                      >
                        <span className="font-medium text-ink">{item.name}</span>
                        <span className="tabular-nums font-semibold text-ink shrink-0">
                          {item.amount} {item.unit}{' '}
                          <span className="text-xs font-normal text-ink-secondary">({item.basis})</span>
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-allergen-soft border border-allergen/25 p-3.5 text-sm">
                    <div className="flex items-center gap-2 font-semibold text-allergen">
                      <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Mengandung: Oat (Serealia mengandung gluten)</span>
                    </div>
                    <p className="text-ink-secondary text-xs mt-1">
                      Bukti label: &quot;Informasi Alergen: Mengandung oat (serealia).&quot;
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Three Steps */}
            <section className="space-y-6">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                  Tiga langkah sederhana membaca label
                </h2>
                <p className="text-ink-secondary mt-2">
                  Dirancang untuk membaca tulisan kecil pada kemasan makanan dan minuman tanpa mengubah
                  data asli yang tercetak.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    step: '01',
                    title: 'Unggah foto kemasan',
                    desc: 'Pilih foto bagian komposisi dan tabel nutrisi dalam format JPG, PNG, atau WebP (maksimal 10 MB per file).',
                  },
                  {
                    step: '02',
                    title: 'Ekstraksi & validasi skema',
                    desc: 'Backend memeriksa keabsahan gambar, mengirimnya ke model multimodal, dan memvalidasi hasil secara ketat.',
                  },
                  {
                    step: '03',
                    title: 'Periksa bukti & unduh',
                    desc: 'Tinjau nilai gizi per sajian atau per 100 g/ml, cek bukti teks alergen, baca penjelasan istilah, lalu unduh laporan.',
                  },
                ].map((item) => (
                  <article
                    key={item.step}
                    className="bg-surface border border-subtle rounded-2xl p-6 space-y-2.5"
                  >
                    <span className="font-display text-2xl font-bold text-brand">{item.step}</span>
                    <h3 className="font-display text-lg font-bold text-ink">{item.title}</h3>
                    <p className="text-sm text-ink-secondary leading-relaxed">{item.desc}</p>
                  </article>
                ))}
              </div>
            </section>

            {/* Sample Gallery */}
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                    Contoh hasil analisis [CONTOH]
                  </h2>
                  <p className="text-ink-secondary mt-1">
                    Uji tampilan hasil lengkap untuk produk dengan tabel nutrisi, alergen ganda, hingga
                    produk tanpa tabel gizi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('compare')}
                  className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-lg border border-subtle bg-surface hover:bg-muted text-sm font-semibold text-ink cursor-pointer self-start sm:self-auto"
                >
                  <Columns2 className="w-4 h-4" aria-hidden="true" />
                  <span>Bandingkan Dua Label</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {SAMPLE_ANALYSES.map((sample) => (
                  <article
                    key={sample.id}
                    className="bg-surface border border-subtle rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2 min-w-0">
                      <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-muted text-ink-secondary">
                        [CONTOH] {sample.badge}
                      </span>
                      <h3 className="font-display text-lg font-bold text-ink break-words">
                        {sample.product_name}
                      </h3>
                      <p className="text-sm text-ink-secondary">
                        {sample.brand} ({sample.ingredients.length} bahan,{' '}
                        {sample.nutrition_facts.length} entri gizi)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenSample(sample)}
                      className="w-full min-h-[44px] px-4 rounded-lg border border-subtle hover:bg-muted text-sm font-semibold text-ink transition-colors cursor-pointer"
                    >
                      Buka Ringkasan Label
                    </button>
                  </article>
                ))}
              </div>
            </section>

            {/* Verification Note Banner */}
            <section className="rounded-2xl bg-caution-soft border border-caution/30 p-5 sm:p-6 flex items-start gap-3.5">
              <Info className="w-5 h-5 text-caution shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm text-ink space-y-1">
                <p className="font-semibold">Batas penggunaan LabelLens AI</p>
                <p className="text-ink-secondary">
                  Aplikasi ini adalah alat bantu membaca label kemasan, bukan alat diagnosis medis atau
                  penentu keamanan konsumsi. Informasi yang tidak ditemukan pada foto selalu ditandai
                  sebagai tidak terdeteksi pada teks yang terbaca, bukan bebas alergen. Selalu periksa
                  kemasan asli produk.
                </p>
              </div>
            </section>
          </div>
        )}

        {view === 'scan' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Photo Guidelines */}
              <aside className="lg:col-span-4 bg-surface border border-subtle rounded-2xl p-6 space-y-5">
                <div>
                  <h1 className="font-display text-2xl font-bold text-ink">Unggah Foto Label</h1>
                  <p className="text-sm text-ink-secondary mt-1.5">
                    Unggah satu atau beberapa foto dari produk yang sama (maksimal {MAX_FILES} foto,{' '}
                    {MAX_FILE_SIZE_MB} MB per file).
                  </p>
                </div>

                <div className="space-y-3 text-sm">
                  <h2 className="font-semibold text-ink">Panduan agar teks terbaca jelas</h2>
                  <ul className="space-y-2.5 text-ink-secondary">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-herb shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Prioritaskan bagian daftar komposisi dan tabel Informasi Nilai Gizi.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-herb shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Tambahkan foto bagian depan kemasan untuk membantu mengenali nama produk.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-herb shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Gunakan pencahayaan merata dan hindari pantulan silau pada kemasan plastik.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-herb shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Format didukung: JPG, JPEG, PNG, dan WebP.</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-3 border-t border-subtle space-y-2">
                  <label htmlFor="language-select" className="block text-sm font-semibold text-ink">
                    Bahasa penjelasan sederhana
                  </label>
                  <select
                    id="language-select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-lg border border-subtle bg-canvas text-ink text-sm"
                  >
                    <option value="id">Bahasa Indonesia</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </aside>

              {/* Right Column: Upload Dropzone & Preview */}
              <section className="lg:col-span-8 space-y-5 min-w-0">
                {apiError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-allergen-soft border border-allergen/35 p-4 flex items-start gap-3 text-sm"
                  >
                    <AlertTriangle className="w-5 h-5 text-allergen shrink-0 mt-0.5" />
                    <div className="space-y-1 flex-1 min-w-0">
                      <p className="font-semibold text-allergen">Analisis tidak dapat diselesaikan</p>
                      <p className="text-ink">{apiError}</p>
                    </div>
                  </div>
                )}

                {uploadErrors.length > 0 && (
                  <div
                    role="alert"
                    className="rounded-xl bg-caution-soft border border-caution/35 p-4 space-y-1 text-sm"
                  >
                    <p className="font-semibold text-caution">Periksa file yang dipilih</p>
                    <ul className="list-disc pl-5 text-ink space-y-0.5">
                      {uploadErrors.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleAddFiles(e.dataTransfer.files);
                  }}
                  className={`rounded-2xl border-2 border-dashed p-8 sm:p-10 text-center transition-colors ${
                    isDragging
                      ? 'border-brand bg-brand-soft'
                      : 'border-subtle bg-surface hover:border-brand/50'
                  }`}
                >
                  <div className="mx-auto w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-brand mb-4">
                    <Upload className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="font-display text-xl font-bold text-ink">
                    Tarik dan lepas foto label di sini
                  </h2>
                  <p className="text-sm text-ink-secondary mt-1.5 mb-5">
                    Atau pilih langsung dari galeri maupun kamera perangkat Anda.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold cursor-pointer"
                    >
                      <FileImage className="w-4 h-4" aria-hidden="true" />
                      <span>Pilih Foto dari Perangkat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-lg border border-subtle bg-canvas hover:bg-muted text-ink text-sm font-semibold cursor-pointer"
                    >
                      <Camera className="w-4 h-4" aria-hidden="true" />
                      <span>Ambil dari Kamera</span>
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      handleAddFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => {
                      handleAddFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </div>

                {/* Image Previews */}
                {previews.length > 0 ? (
                  <div className="bg-surface border border-subtle rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-semibold text-ink">
                        Pratinjau foto ({previews.length}/{MAX_FILES})
                      </h3>
                      <button
                        type="button"
                        onClick={handleClearFiles}
                        className="text-sm font-medium text-allergen hover:underline min-h-[44px] px-2 cursor-pointer"
                      >
                        Hapus semua
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {previews.map((item, idx) => (
                        <div
                          key={item.id}
                          className="border border-subtle rounded-xl overflow-hidden bg-muted flex flex-col"
                        >
                          <div className="aspect-[4/3] bg-canvas flex items-center justify-center overflow-hidden">
                            <img
                              src={item.url}
                              alt={`Pratinjau ${item.name}`}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="p-3 bg-surface flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-ink truncate">{item.name}</p>
                              <p className="text-xs text-ink-secondary tabular-nums">{item.sizeKb} KB</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveFile(idx)}
                              aria-label={`Hapus ${item.name}`}
                              className="w-11 h-11 rounded-lg hover:bg-allergen-soft text-ink-secondary hover:text-allergen flex items-center justify-center shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-ink-secondary">
                        Pastikan angka nilai gizi dan daftar komposisi tidak terpotong.
                      </p>
                      <button
                        type="button"
                        onClick={handleAnalyze}
                        className="inline-flex items-center gap-2 px-6 min-h-[48px] rounded-lg bg-brand hover:bg-brand-hover text-white font-semibold cursor-pointer"
                      >
                        <ScanLine className="w-5 h-5" aria-hidden="true" />
                        <span>Analisis Label</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-surface border border-subtle rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="font-semibold text-ink">Belum ada foto diunggah</p>
                      <p className="text-sm text-ink-secondary">
                        Ingin melihat bentuk hasil terlebih dahulu? Buka salah satu contoh label produk.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenSample(SAMPLE_ANALYSES[0])}
                      className="px-4 min-h-[44px] rounded-lg border border-subtle bg-canvas hover:bg-muted text-sm font-semibold text-ink shrink-0 cursor-pointer"
                    >
                      Buka Contoh Produk
                    </button>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {view === 'analyzing' && (
          <div className="max-w-xl mx-auto px-4 py-16 sm:py-24">
            <div className="bg-surface border border-subtle rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
                  <RefreshCw className="w-5 h-5 animate-spin" aria-hidden="true" />
                </span>
                <div>
                  <h1 className="font-display text-2xl font-bold text-ink">Sedang memproses label</h1>
                  <p className="text-sm text-ink-secondary">
                    Mohon jangan menutup halaman ini selama proses berjalan.
                  </p>
                </div>
              </div>

              <ol className="space-y-3" aria-live="polite">
                {LOADING_STEPS.map((label, idx) => {
                  const done = idx < loadingStep;
                  const active = idx === loadingStep;
                  return (
                    <li
                      key={label}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border text-sm ${
                        active
                          ? 'border-brand bg-brand-soft text-ink font-semibold'
                          : done
                          ? 'border-herb/30 bg-herb-soft text-ink'
                          : 'border-subtle bg-canvas text-ink-secondary'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs shrink-0">
                        {done ? 'OK' : idx + 1}
                      </span>
                      <span>{label}</span>
                    </li>
                  );
                })}
              </ol>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleCancelAnalysis}
                  className="px-4 min-h-[44px] rounded-lg border border-subtle hover:bg-muted text-sm font-semibold text-ink cursor-pointer"
                >
                  Batalkan
                </button>
              </div>
            </div>
          </div>
        )}

        {view === 'result' && activeResult && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
            {/* Top Action Bar & Product Header */}
            <section className="bg-surface border border-subtle rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-muted text-ink-secondary">
                      {activeResult.badge || 'Hasil Ekstraksi'}
                    </span>
                    {activeResult.product_category && (
                      <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-herb-soft text-herb">
                        {activeResult.product_category}
                      </span>
                    )}
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink break-words">
                    {activeResult.product_name || 'Nama produk tidak terbaca pada foto'}
                  </h1>
                  <p className="text-sm sm:text-base text-ink-secondary">
                    Merek: <strong className="text-ink">{activeResult.brand || 'Tidak terbaca'}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 no-print">
                  <button
                    type="button"
                    onClick={handleDownloadReport}
                    className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Unduh Laporan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-lg border border-subtle bg-canvas hover:bg-muted text-sm font-semibold text-ink cursor-pointer"
                  >
                    <Printer className="w-4 h-4" aria-hidden="true" />
                    <span>Cetak / PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('scan')}
                    className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-lg border border-subtle bg-surface hover:bg-muted text-sm font-semibold text-ink cursor-pointer"
                  >
                    <ScanLine className="w-4 h-4" aria-hidden="true" />
                    <span>Scan Produk Lain</span>
                  </button>
                </div>
              </div>

              {/* Serving Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-subtle">
                <div className="rounded-xl bg-canvas border border-subtle p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Ukuran Sajian
                  </span>
                  <p className="text-base font-bold text-ink mt-1">
                    {activeResult.serving_information?.serving_size || 'Tidak tercantum pada foto'}
                  </p>
                </div>
                <div className="rounded-xl bg-canvas border border-subtle p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Jumlah Sajian per Kemasan
                  </span>
                  <p className="text-base font-bold text-ink mt-1">
                    {activeResult.serving_information?.servings_per_package || 'Tidak tercantum pada foto'}
                  </p>
                </div>
              </div>
            </section>

            {/* Allergens & Readability Grid */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-surface border border-subtle rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="w-5 h-5 text-allergen shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-xl font-bold text-ink">Peringatan Alergen</h2>
                </div>
                {activeResult.allergen_mentions.length > 0 ? (
                  <div className="space-y-3">
                    {activeResult.allergen_mentions.map((al, idx) => {
                      const isContains = al.status === 'explicitly_contains';
                      const isMay = al.status === 'may_contain';
                      const statusLabel = isContains
                        ? 'Mengandung'
                        : isMay
                        ? 'Dapat mengandung'
                        : 'Tidak terdeteksi pada teks yang terbaca';
                      const cardStyle = isContains
                        ? 'bg-allergen-soft border-allergen/30'
                        : isMay
                        ? 'bg-caution-soft border-caution/30'
                        : 'bg-muted border-subtle';
                      const badgeStyle = isContains
                        ? 'bg-allergen text-white'
                        : isMay
                        ? 'bg-caution text-white'
                        : 'bg-ink text-white';

                      return (
                        <div key={`${al.name}-${idx}`} className={`rounded-xl border p-4 space-y-1.5 ${cardStyle}`}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-ink">{al.name}</span>
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${badgeStyle}`}>
                              {statusLabel}
                            </span>
                          </div>
                          <p className="text-sm text-ink-secondary">
                            Bukti teks label: <span className="text-ink">{al.evidence_text}</span>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl bg-muted border border-subtle p-4 text-sm text-ink-secondary">
                    <p className="font-semibold text-ink">Tidak terdeteksi pada teks yang terbaca</p>
                    <p className="mt-1">
                      Bukan berarti produk bebas alergen. Periksa kembali kemasan asli sebelum konsumsi.
                    </p>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 bg-surface border border-subtle rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-caution shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-xl font-bold text-ink">Keterbacaan & Verifikasi</h2>
                </div>
                {activeResult.unreadable_sections.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-caution">
                      Bagian yang perlu diperiksa ulang
                    </p>
                    <ul className="space-y-2 text-sm text-ink">
                      {activeResult.unreadable_sections.map((sec, i) => (
                        <li key={i} className="rounded-lg bg-caution-soft border border-caution/25 p-3">
                          {sec}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-sm text-herb bg-herb-soft rounded-lg p-3">
                    Tidak ada bagian buram yang tercatat, namun tetap periksa kemasan asli.
                  </p>
                )}

                <div className="pt-2 border-t border-subtle space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Catatan Verifikasi
                  </p>
                  <ul className="list-disc pl-5 text-sm text-ink-secondary space-y-1">
                    {activeResult.verification_notes.map((note, i) => (
                      <li key={i}>{note}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Nutrition Facts (Editorial Culinary Menu Style) */}
            <section className="bg-surface border border-subtle rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-subtle pb-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">Informasi Nilai Gizi</h2>
                  <p className="text-sm text-ink-secondary mt-0.5">
                    Angka, satuan, dan basis penyajian ditampilkan persis seperti tercetak pada label.
                  </p>
                </div>
                {uniqueBases.length > 2 && (
                  <div className="flex flex-wrap gap-2 no-print">
                    {uniqueBases.map((basis) => (
                      <button
                        key={basis}
                        type="button"
                        onClick={() => setBasisFilter(basis)}
                        className={`px-3.5 min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                          basisFilter === basis
                            ? 'bg-brand text-white'
                            : 'bg-muted text-ink hover:bg-subtle'
                        }`}
                      >
                        {basis === 'all' ? 'Semua Basis' : basis}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {filteredNutrition.length > 0 ? (
                <div className="divide-y divide-subtle">
                  {filteredNutrition.map((item, idx) => {
                    const key = `nut-${idx}`;
                    const open = Boolean(expandedSources[key]);
                    return (
                      <div key={key} className="py-3.5">
                        <div className="flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <p className="font-semibold text-ink break-words">{item.name}</p>
                            <span className="inline-block text-xs text-ink-secondary mt-0.5">
                              Basis: {item.basis}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-base sm:text-lg font-bold tabular-nums text-ink">
                              {item.amount ?? 'Tidak terbaca'} {item.unit || ''}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedSources((prev) => ({ ...prev, [key]: !prev[key] }))
                              }
                              aria-expanded={open}
                              className="inline-flex items-center gap-1 px-2.5 min-h-[44px] rounded-lg border border-subtle bg-canvas hover:bg-muted text-xs font-semibold text-ink-secondary cursor-pointer no-print"
                            >
                              <span>Bukti</span>
                              {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                        {open && (
                          <p className="mt-2 text-xs text-ink-secondary bg-muted rounded-lg px-3 py-2">
                            Teks asli pada label: <span className="text-ink font-medium">{item.source_text}</span>
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl bg-muted p-5 text-sm text-ink-secondary">
                  <p className="font-semibold text-ink">Informasi nilai gizi tidak tersedia pada foto ini</p>
                  <p className="mt-1">
                    Sistem tidak menebak angka gizi. Jika kemasan memiliki tabel nutrisi di sisi lain,
                    unggah foto sisi tersebut pada halaman Scan.
                  </p>
                </div>
              )}
            </section>

            {/* Ingredients & Simple Term Explanations */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 bg-surface border border-subtle rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-5 h-5 text-brand shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-xl font-bold text-ink">Daftar Komposisi</h2>
                </div>
                {activeResult.ingredients.length > 0 ? (
                  <ul className="space-y-2.5">
                    {activeResult.ingredients.map((ing, idx) => (
                      <li
                        key={`${ing.name}-${idx}`}
                        className="rounded-xl border border-subtle bg-canvas p-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5"
                      >
                        <span className="font-semibold text-ink break-words">
                          {idx + 1}. {ing.name}
                        </span>
                        <span className="text-xs text-ink-secondary break-words">
                          Teks label: {ing.source_text}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-secondary bg-muted rounded-xl p-4">
                    Daftar komposisi tidak terbaca pada foto yang diunggah.
                  </p>
                )}

                {activeResult.general_explanation.length > 0 && (
                  <div className="pt-4 border-t border-subtle space-y-2">
                    <h3 className="text-sm font-bold text-ink">Ringkasan Umum</h3>
                    <ul className="list-disc pl-5 text-sm text-ink-secondary space-y-1.5">
                      {activeResult.general_explanation.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 bg-surface border border-subtle rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <HelpCircle className="w-5 h-5 text-herb shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-xl font-bold text-ink">Penjelasan Istilah</h2>
                </div>
                <p className="text-sm text-ink-secondary">
                  Pilih istilah di bawah untuk membaca penjelasan sederhana tanpa mengubah data asli label.
                </p>
                {activeResult.term_explanations.length > 0 ? (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {activeResult.term_explanations.map((item) => {
                        const active = selectedTerm?.term === item.term;
                        return (
                          <button
                            key={item.term}
                            type="button"
                            onClick={() => setSelectedTerm(item)}
                            className={`px-3.5 min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer text-left ${
                              active
                                ? 'bg-herb text-white'
                                : 'bg-muted text-ink hover:bg-subtle'
                            }`}
                          >
                            {item.term}
                          </button>
                        );
                      })}
                    </div>
                    {selectedTerm && (
                      <div className="rounded-xl bg-herb-soft border border-herb/25 p-4 space-y-1.5">
                        <p className="font-bold text-ink">{selectedTerm.term}</p>
                        <p className="text-sm text-ink-secondary leading-relaxed">
                          {selectedTerm.simple_explanation}
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-ink-secondary bg-muted rounded-xl p-4">
                    Belum ada istilah teknis tambahan yang diekstrak pada foto ini.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}

        {view === 'compare' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                Bandingkan Dua Label Produk
              </h1>
              <p className="text-sm sm:text-base text-ink-secondary">
                Menyandingkan data yang berhasil diekstrak dalam sesi browser ini tanpa memberikan
                penilaian medis atau label lebih sehat.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-surface border border-subtle rounded-2xl p-5">
              <div className="space-y-1.5">
                <label htmlFor="compare-left" className="text-sm font-semibold text-ink">
                  Produk A
                </label>
                <select
                  id="compare-left"
                  value={compareLeft?.id || ''}
                  onChange={(e) => setCompareLeftId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-lg border border-subtle bg-canvas text-ink text-sm"
                >
                  {sessionHistory.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.product_name || 'Produk tanpa nama'} ({item.brand || 'Merek tidak terbaca'})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="compare-right" className="text-sm font-semibold text-ink">
                  Produk B
                </label>
                <select
                  id="compare-right"
                  value={compareRight?.id || ''}
                  onChange={(e) => setCompareRightId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-lg border border-subtle bg-canvas text-ink text-sm"
                >
                  {sessionHistory.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.product_name || 'Produk tanpa nama'} ({item.brand || 'Merek tidak terbaca'})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[compareLeft, compareRight].map((prod, idx) => (
                <article
                  key={`${prod.id}-${idx}`}
                  className="bg-surface border border-subtle rounded-2xl p-6 space-y-4 min-w-0"
                >
                  <div className="border-b border-subtle pb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-brand">
                      Produk {idx === 0 ? 'A' : 'B'}
                    </span>
                    <h2 className="font-display text-xl font-bold text-ink mt-0.5 break-words">
                      {prod.product_name || 'Tidak terbaca'}
                    </h2>
                    <p className="text-sm text-ink-secondary">
                      {prod.brand || 'Merek tidak terbaca'} | Sajian:{' '}
                      {prod.serving_information?.serving_size || 'Tidak tercantum'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-ink">Nilai Gizi Tercetak</h3>
                    {prod.nutrition_facts.length > 0 ? (
                      <div className="divide-y divide-subtle text-sm">
                        {prod.nutrition_facts.map((n, i) => (
                          <div key={i} className="py-2 flex items-baseline justify-between gap-3">
                            <span className="text-ink">{n.name}</span>
                            <span className="tabular-nums font-semibold text-ink shrink-0">
                              {n.amount ?? '-'} {n.unit || ''}{' '}
                              <span className="text-xs font-normal text-ink-secondary">({n.basis})</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-ink-secondary bg-muted rounded-lg p-3">
                        Tabel nilai gizi tidak tersedia pada foto.
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-subtle">
                    <h3 className="text-sm font-bold text-ink">Alergen Tercatat</h3>
                    {prod.allergen_mentions.length > 0 ? (
                      <ul className="space-y-1.5 text-sm">
                        {prod.allergen_mentions.map((a, i) => (
                          <li key={i} className="text-ink-secondary">
                            <strong className="text-ink">{a.name}</strong> (
                            {a.status === 'explicitly_contains'
                              ? 'Mengandung'
                              : a.status === 'may_contain'
                              ? 'Dapat mengandung'
                              : 'Tidak terdeteksi pada teks yang terbaca'}
                            )
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-ink-secondary">Tidak terdeteksi pada teks yang terbaca.</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-subtle bg-surface no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm text-ink-secondary">
          <p>
            <strong className="text-ink font-display">LabelLens AI</strong>: alat bantu membaca label
            kemasan, bukan saran medis. Selalu periksa kemasan asli.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('scan')}
            className="text-brand font-semibold hover:underline min-h-[44px] inline-flex items-center cursor-pointer"
          >
            Mulai pemindaian baru
          </button>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-ink text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
