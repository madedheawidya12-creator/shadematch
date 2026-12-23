// Fungsi skor dan bobot untuk mesin rekomendasi.
// Modul murni, menerima input numerik/string dari kuis dan properti shade,
// menghasilkan skor numerik. Tidak berupa fungsi CLI atau DB query.

import { WEIGHTS, DELTA_E, FINISH_OPTIONS, SCORE_SCALE, TIE_BREAK } from "./config";
import { deltaE76, scoreColor as scoreColorFn } from "./color";

// Validasi input dasar
function assertPositive(name: string, value: number, min = 0): void {
  if (value < min) {
    throw new Error(`${name} harus >= ${min}, got ${value}`);
  }
}

// 1. Skor warna: normalisasi Delta E ke 0-1.
//    Semakin kecil Delta E, semakin tinggi skor.
//    Batas: DE <= DE.min → skor 1; DE >= DE.max → skor 0.
export function scoreColor(deltaE: number): number {
  assertPositive("deltaE", deltaE, 0);
  if (deltaE <= DELTA_E.min) return 1;
  if (deltaE >= DELTA_E.max) return 0;
  return (DELTA_E.max - deltaE) / (DELTA_E.max - DELTA_E.min);
}

// 2. Skor harga: clamp(1 - harga / budget, 0, 1).
//    Semakin jauh harga di bawah budget, skor makin tinggi.
//    Jika price > budget, skor masih 0 (karena hard filter sudah mengeluarkannya sebelum skor).
export function scoreHarga(price: number, budget: number): number {
  assertPositive("price", price, 0);
  assertPositive("budget", budget, 0);
  if (price >= budget) return 0; // sudah lewat budget (hard filter)
  const raw = 1 - price / budget;
  return Math.max(0, Math.min(1, raw));
}

// 3. Skor jenis kulit: biner 1/0.
//    1 jika shade.meetSkinType ada di list skinType pengguna, selainnya 0.
//    Fungsi ini menerima string[] skinType dari user dan string[] skinTypes dari shade.
export function scoreKulit(userSkinTypes: string[], shadeSkinTypes: string[]): number {
  if (userSkinTypes.length === 0 || shadeSkinTypes.length === 0) return 0;
  // Cek apakah ada intersection (any match)
  for (const ut of userSkinTypes) {
    for (const st of shadeSkinTypes) {
      if (ut === st) return 1;
    }
  }
  return 0;
}

// 4. Skor undertone: biner 1/0.
//    Kategori shade harus sama dengan input (case-insensitive, karena DB menyimpan uppercase).
//    Warna target sudah memakai undertone untuk arah hue; komponen ini menjaga kategori tetap sesuai.
export function scoreUndertone(inputUndertone: string, shadeUndertone: string): number {
  return inputUndertone.trim().toLowerCase() === shadeUndertone.trim().toLowerCase()
    ? 1
    : 0;
}

// 5. Skor finish: biner 1/0.
//    1 jika shade.finish === finishChoice, selainnya 0.
//    Jika user tidak memilih finish, skor ini diabaikan (diluar rumus).
export function scoreFinish(shadeFinish: string | undefined, finishChoice: string | undefined): number {
  if (!finishChoice || finishChoice === FINISH_OPTIONS.optional) return 0; // user tidak memilih
  if (shadeFinish === finishChoice) return 1;
  return 0;
}

// 5. Menentukan apakah finish dipilih pengguna (opsional).
//    Mengembalikan true jika user memberikan salah satu dari matte/natural/dewy.
export function isFinishChosen(choice: string | undefined): boolean {
  if (!choice) return false;
  return choice === FINISH_OPTIONS.matte ||
    choice === FINISH_OPTIONS.natural ||
    choice === FINISH_OPTIONS.dewy;
}

// 6. Menghitung skor gabungan (tanpa finish terlebih dahulu),
//    lalu aplikasi normalisasi jika finish opsional.
export function computeSubtotal(
  c: number, // warna 0-1
  k: number // kulit 0-1
): number {
  // Bobot dasar tanpa finish: 0.50*warna + 0.20*undertone + 0.15*kulit
  // undertone kategori dianggap "1" karena sudah divalidasi konsisten di layer sebelumnya;
  // komponen nilai di-layer sudah memastikan undertone target sudah dibuat.
  // Sisa: 0.50 + 0.15 = 0.65 dari total 1.0 (jika finish tidak dipilih, total normalisasi 0.95).
  // Untuk menyederhanakan: kita kalikan bobot dan nanti normalisasi di layer luar.
  return WEIGHTS.warna * c + WEIGHTS.kulit * k + WEIGHTS.undertone; // undertone dianggap 1 karena sudah dicek
}

// 7. Normalisasi total skor ke 0-1 range saat finish opsional.
//    Jika finish dipilih: total bobot = 1.0 (warna 0.5 + undertone 0.2 + kulit 0.15 + harga 0.1 + finish 0.05).
//    Jika finish tidak dipilih: total bobot = 0.95, dan sisa 0.05 didistribusikan ulang proporsional.
//    Fungsi ini mengembalikan skor akhir 0-1 yang sudah dikalikan 100 dan dibulatkan 1 desimal.

export function finalizeScore(
  subtotal: number,
  hasFinish: boolean,
  finishScore: number
): number {
  // subtotal sudah termasuk warna + kulit + bobot undertone (anggap 1)
  // tambahkan harga jika relevan (sudah dihitung di luar sebagai weight * score)
  // Lalu tambahkan finish jika ada.

  if (hasFinish) {
    // total = subtotal + WEIGHTS.harga * scoreHarga + WEIGHTS.finish * finishScore
    // tapi fungsi ini diterima subtotal saja, layer luar yang memasukkan harga dan finish.
    // Untuk menghindari confusion, kita pakai formula lengkap di recommend.ts.
    // Fungsi ini hanya memastikan result antara 0-1.
    return Math.max(0, Math.min(1, subtotal));
  } else {
    // normalisasi ke 0.95 total, sisa 0.05 didistribusikan ulang proporsional
    // caranya: bagi subtotal dengan 0.95 agar totalnya kembali ke skala 0-1 (dengan asumsi 0.05
    // "hilang" karena finish tidak dipilih, skor akan terlihat sedikit lebih rendah rata-rata).
    const normalized = subtotal / 0.95;
    return Math.max(0, Math.min(1, normalized));
  }
}

// Contoh alias untuk dokumentasi tercekap:
// const warnaScore = scoreColor(de);
// const hargaScore = scoreHarga(price, budget);
// const kulitScore = scoreKulit(userSkin, shadeSkin);
// const finishScore = scoreFinish(shadeFinish, finishChoice);

export { WEIGHTS, DELTA_E, FINISH_OPTIONS, SCORE_SCALE, TIE_BREAK };
