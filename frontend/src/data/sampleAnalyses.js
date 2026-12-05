/**
 * Contoh hasil ekstraksi label produk untuk demonstrasi interaktif,
 * pengujian alur hasil, dan fitur perbandingan dua label dalam satu sesi.
 * Seluruh data mematuhi skema Pydantic LabelAnalysisData tanpa klaim medis.
 */

export const SAMPLE_ANALYSES = [
  {
    id: 'sample-oat-barista',
    badge: 'Minuman Nabati',
    product_name: 'Susu Oat Barista Original',
    brand: 'NusaGrain',
    product_category: 'Minuman nabati UHT',
    serving_information: {
      serving_size: '200 ml (1 gelas)',
      servings_per_package: '5 sajian per kemasan (1 L)',
    },
    nutrition_facts: [
      {
        name: 'Energi Total',
        amount: '110',
        unit: 'kkal',
        basis: 'per sajian',
        source_text: 'Energi Total 110 kkal (per sajian 200 ml)',
      },
      {
        name: 'Lemak Total',
        amount: '3.5',
        unit: 'g',
        basis: 'per sajian',
        source_text: 'Lemak Total 3,5 g',
      },
      {
        name: 'Lemak Jenuh',
        amount: '0.5',
        unit: 'g',
        basis: 'per sajian',
        source_text: 'Lemak Jenuh 0,5 g',
      },
      {
        name: 'Protein',
        amount: '2',
        unit: 'g',
        basis: 'per sajian',
        source_text: 'Protein 2 g',
      },
      {
        name: 'Karbohidrat Total',
        amount: '17',
        unit: 'g',
        basis: 'per sajian',
        source_text: 'Karbohidrat Total 17 g',
      },
      {
        name: 'Gula',
        amount: '7',
        unit: 'g',
        basis: 'per sajian',
        source_text: 'Gula 7 g (gula alami dari hidrolisis oat)',
      },
      {
        name: 'Garam (Natrium)',
        amount: '95',
        unit: 'mg',
        basis: 'per sajian',
        source_text: 'Natrium 95 mg',
      },
      {
        name: 'Kalsium',
        amount: '240',
        unit: 'mg',
        basis: 'per sajian',
        source_text: 'Kalsium 240 mg (20% AKG)',
      },
      {
        name: 'Energi (Acuan 100 ml)',
        amount: '55',
        unit: 'kkal',
        basis: 'per 100 ml',
        source_text: '55 kkal / 100 ml',
      },
    ],
    ingredients: [
      { name: 'Air', source_text: 'Air' },
      { name: 'Oat (10%)', source_text: 'Oat (10%)' },
      { name: 'Minyak nabati (kanola)', source_text: 'Minyak nabati (kanola)' },
      { name: 'Penstabil dikalium fosfat', source_text: 'Penstabil dikalium fosfat (E340ii)' },
      { name: 'Kalsium karbonat', source_text: 'Kalsium karbonat' },
      { name: 'Garam laut', source_text: 'Garam laut' },
      { name: 'Vitamin B2, B12, dan D2', source_text: 'Vitamin (B2, B12, D2)' },
    ],
    allergen_mentions: [
      {
        name: 'Oat (Serealia mengandung gluten)',
        status: 'explicitly_contains',
        evidence_text: 'Informasi Alergen: Mengandung oat (serealia).',
      },
      {
        name: 'Kedelai & Kacang Pohon',
        status: 'may_contain',
        evidence_text: 'Dapat mengandung kedelai dan kacang almond karena diproduksi menggunakan peralatan yang sama.',
      },
    ],
    unreadable_sections: [
      'Kode batch dan tanggal baik digunakan sebelum pada lipatan atas kemasan terpotong sebagian.',
    ],
    general_explanation: [
      'Komposisi utama adalah air dan oat 10%, ditambah minyak kanola untuk tekstur creamy saat dibuat busa kopi.',
      'Label mencantumkan nilai gizi dalam dua basis berbeda: per sajian (200 ml) dan energi per 100 ml. Pastikan membandingkan pada basis yang sama.',
    ],
    term_explanations: [
      {
        term: 'Dikalium fosfat (E340ii)',
        simple_explanation: 'Bahan tambahan pangan pengatur keasaman dan penstabil agar minuman nabati tidak mudah pecah atau menggumpal saat dicampur kopi panas.',
        category: 'ingredient',
      },
      {
        term: 'Kalsium karbonat',
        simple_explanation: 'Sumber mineral kalsium yang umum ditambahkan (fortifikasi) ke dalam minuman nabati.',
        category: 'ingredient',
      },
      {
        term: 'Basis per sajian vs per 100 ml',
        simple_explanation: 'Angka per sajian berlaku untuk 1 gelas (200 ml), sedangkan per 100 ml adalah takaran standar untuk membandingkan dua produk secara setara.',
        category: 'nutrition',
      },
      {
        term: 'Dapat mengandung (May contain)',
        simple_explanation: 'Peringatan kehati-hatian bahwa produk dibuat di fasilitas yang juga memproses alergen tersebut, berbeda dari bahan yang sengaja dicampurkan.',
        category: 'allergen',
      },
    ],
    verification_notes: [
      'Periksa kembali informasi pada kemasan asli, terutama terkait alergen, nilai gizi, dan tanggal kedaluwarsa.',
      'Kode produksi pada bagian atas kemasan tidak terbaca utuh dari foto.',
    ],
  },
  {
    id: 'sample-granola-cokelat',
    badge: 'Sereal & Camilan',
    product_name: 'Granola Panggang Cokelat Hitam & Kacang Mete',
    brand: 'Lumbung Pagi',
    product_category: 'Makanan ringan sereal',
    serving_information: {
      serving_size: '45 g (4 sendok makan)',
      servings_per_package: '8 sajian per kemasan (360 g)',
    },
    nutrition_facts: [
      {
        name: 'Energi Total',
        amount: '210',
        unit: 'kkal',
        basis: 'per sajian',
        source_text: 'Energi Total 210 kkal per 45 g',
      },
      {
        name: 'Lemak Total',
        amount: '9',
        unit: 'g',
        basis: 'per sajian',
        source_text: 'Lemak Total 9 g',
      },
      {
        name: 'Lemak Jenuh',
        amount: '3.5',
        unit: 'g',
        basis: 'per sajian',
        source_text: 'Lemak Jenuh 3,5 g',
      },
      {
        name: 'Protein',
        amount: '5',
        unit: 'g',
        basis: 'per sajian',
        source_text: 'Protein 5 g',
      },
      {
        name: 'Karbohidrat Total',
        amount: '28',
        unit: 'g',
        basis: 'per sajian',
        source_text: 'Karbohidrat Total 28 g',
      },
      {
        name: 'Serat Pangan',
        amount: '4',
        unit: 'g',
        basis: 'per sajian',
        source_text: 'Serat Pangan 4 g',
      },
      {
        name: 'Gula',
        amount: '9',
        unit: 'g',
        basis: 'per sajian',
        source_text: 'Gula 9 g',
      },
      {
        name: 'Garam (Natrium)',
        amount: '65',
        unit: 'mg',
        basis: 'per sajian',
        source_text: 'Natrium 65 mg',
      },
    ],
    ingredients: [
      { name: 'Oat gandum utuh (48%)', source_text: 'Oat gandum utuh (48%)' },
      { name: 'Nektar kelapa organik', source_text: 'Nektar kelapa organik' },
      { name: 'Kacang mete panggang (12%)', source_text: 'Kacang mete panggang (12%)' },
      { name: 'Cokelat hitam (10%)', source_text: 'Cokelat hitam (massa kakao, gula tebu, lesitin kedelai)' },
      { name: 'Minyak kelapa', source_text: 'Minyak kelapa' },
      { name: 'Bubuk kakao', source_text: 'Bubuk kakao' },
      { name: 'Garam laut', source_text: 'Garam laut' },
      { name: 'Antioksidan tokoferol campuran', source_text: 'Antioksidan tokoferol campuran alami' },
    ],
    allergen_mentions: [
      {
        name: 'Kacang Mete (Kacang Pohon)',
        status: 'explicitly_contains',
        evidence_text: 'Mengandung kacang mete, oat, dan lesitin kedelai.',
      },
      {
        name: 'Kedelai',
        status: 'explicitly_contains',
        evidence_text: 'Tercantum pada komposisi cokelat hitam: lesitin kedelai.',
      },
      {
        name: 'Susu & Wijen',
        status: 'may_contain',
        evidence_text: 'Dapat mengandung susu dan wijen.',
      },
    ],
    unreadable_sections: [
      'Persentase AKG kolom kanan pada baris Vitamin & Mineral terkena pantulan cahaya.',
    ],
    general_explanation: [
      'Bahan diurutkan dari proporsi terbanyak pada kemasan, dimulai dari oat gandum utuh (48%) dan nektar kelapa.',
      'Tercantum alergen eksplisit (kacang mete, oat, lesitin kedelai) serta peringatan jejak fasilitas (susu dan wijen).',
    ],
    term_explanations: [
      {
        term: 'Lesitin kedelai',
        simple_explanation: 'Pengemulsi berbahan kedelai yang membantu mencampur lemak kakao dan gula agar tekstur cokelat halus merata.',
        category: 'ingredient',
      },
      {
        term: 'Tokoferol campuran',
        simple_explanation: 'Bentuk antioksidan (keluarga Vitamin E) yang ditambahkan untuk memperlambat ketengikan minyak pada bahan panggang.',
        category: 'ingredient',
      },
      {
        term: 'Serat pangan',
        simple_explanation: 'Bagian karbohidrat dari tumbuhan (seperti oat dan kacang) yang tercatat terpisah pada tabel informasi nilai gizi.',
        category: 'nutrition',
      },
    ],
    verification_notes: [
      'Periksa kembali informasi pada kemasan asli, terutama terkait alergen kacang pohon, kedelai, dan jejak susu.',
      'Bagian % AKG di sisi kanan tabel terkena silau lampu sehingga tidak ditampilkan.',
    ],
  },
  {
    id: 'sample-bumbu-soto',
    badge: 'Bumbu Masak (Tanpa Tabel Gizi)',
    product_name: 'Bumbu Racik Soto Ayam Rempah',
    brand: 'Dapur Nusantara',
    product_category: 'Bumbu pasta siap pakai',
    serving_information: {
      serving_size: null,
      servings_per_package: 'Untuk 4 sampai 5 porsi masak (kemasan 50 g)',
    },
    nutrition_facts: [],
    ingredients: [
      { name: 'Bawang merah', source_text: 'Bawang merah' },
      { name: 'Bawang putih', source_text: 'Bawang putih' },
      { name: 'Minyak nabati', source_text: 'Minyak nabati' },
      { name: 'Kunyit', source_text: 'Kunyit' },
      { name: 'Kemiri', source_text: 'Kemiri' },
      { name: 'Serai & daun jeruk', source_text: 'Serai, daun jeruk' },
      { name: 'Garam', source_text: 'Garam' },
      { name: 'Penguat rasa mononatrium glutamat', source_text: 'Penguat rasa mononatrium glutamat (MSG)' },
      { name: 'Pengawet natrium benzoat', source_text: 'Pengawet natrium benzoat' },
    ],
    allergen_mentions: [
      {
        name: 'Tidak terdeteksi pada teks yang terbaca',
        status: 'not_detected',
        evidence_text: 'Tidak ada kotak peringatan alergen khusus yang terbaca pada foto. Periksa kemasan asli (termasuk potensi alergen dari kemiri/rempah).',
      },
    ],
    unreadable_sections: [
      'Tabel Informasi Nilai Gizi tidak terlihat pada foto yang diunggah (hanya bagian komposisi dan petunjuk penyajian).',
    ],
    general_explanation: [
      'Foto ini hanya memuat daftar komposisi tanpa tabel nilai gizi; sistem tidak mengarang angka nutrisi dan menandainya sebagai tidak tersedia.',
      'Peringatan alergen tidak terdeteksi pada teks yang terbaca. Kondisi ini bukan berarti produk pasti tidak mengandung alergen.',
    ],
    term_explanations: [
      {
        term: 'Mononatrium glutamat (MSG)',
        simple_explanation: 'Garam natrium dari asam glutamat yang digunakan sebagai penguat rasa gurih (umami) pada bumbu masak.',
        category: 'ingredient',
      },
      {
        term: 'Natrium benzoat',
        simple_explanation: 'Bahan pengawet pangan yang umum dipakai pada bumbu basah atau saus untuk menghambat pertumbuhan mikroba selama masa simpan.',
        category: 'ingredient',
      },
    ],
    verification_notes: [
      'Periksa kembali kemasan asli secara menyeluruh, termasuk bagian lain kemasan apabila terdapat tabel nilai gizi atau peringatan alergen tambahan.',
    ],
  },
];
