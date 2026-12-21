// Bobot skor dan konstanta centralisasi (AGENTS.md aturan 3).
// Semua nilai di bawah digunakan oleh recommend.ts dan score.ts.
// Jika diubah, pastikan konsisten dengan rumus di PRD bagian 7.

export const WEIGHTS = {
  /** kecocokan warna (0.50 dalam rumus gabungan) */
  warna: 0.5,
  /** kecakapan kategori undertone (0.20) */
  undertone: 0.2,
  /** kecocokan jenis kulit (0.15) */
  kulit: 0.15,
  /** skor harga (0.10) */
  harga: 0.1,
  /** skor finish (0.05) */
  finish: 0.05,
};

// Ambang normalisasi Delta E (tidak tersembunyi di PRD, tapi diabadikan di sini).
export const DELTA_E = {
  /** selisih warna tak terlihat oleh mata manusia (skor 1) */
  min: 2,
  /** selisih warna sangat jelas (skor 0) */
  max: 20,
};

// Skala skor akhir: 0-1 dikalikan 100, dibulatkan 1 desimal.
export const SCORE_SCALE = {
  desimal: 1,
};

// Tie-break urutan deterministik saat skor sama.
export const TIE_BREAK = {
  // 1) Delta E terkecil (warna paling dekat)
  primary: "delta-e",
  // 2) Harga termurah (semakin murah skor makin tinggi)
  secondary: "harga",
  // 3) ID shade ( agar deterministik )
  tertiary: "id",
};

// Konfigurasi finish opsional: jika pengguna tidak memilih finish,
// total bobot dinormalisasi menjadi 0.95 (sisa 0.05 didistribusikan proporsional).
export const FINISH_OPTIONS = {
  matte: "matte",
  natural: "natural",
  dewy: "dewy",
  /** pengguna tidak memilih */
  optional: "optional",
};
