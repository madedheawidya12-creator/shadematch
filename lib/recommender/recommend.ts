// Pipeline rekomendasi: filter -> skor -> top-5 -> alasan.
// Modul murni, input dari kuis dan data shade dari katalog.
// Tidak ada akses database di sini.

import { labFromDepth, deltaE76 } from "./color";
import {
  scoreColor,
  scoreHarga,
  scoreKulit,
  scoreFinish,
  isFinishChosen,
  WEIGHTS,
  DELTA_E,
  FINISH_OPTIONS,
} from "./score";
import type { Shade } from "@/lib/generated/prisma/client";

// Tipe ekstend Shade dengan properti tambahan yang dibutuhkan
// oleh modul rekomendasi (harga, skinTypes, finish).
// Tipe ini digunakan oleh seed, test, dan API layer.
export type ShadeWithScore = Shade & {
  price?: number;
  skinTypes?: string[];
  finish?: string;
};

// Struktur input kuis.
// depth: 1-10 (skala Monk Skin Tone)
// undertone: "warm" | "cool" | "neutral" | "olive"
// skinType: string[] (misal ["oily", "combination"])
// budgetMax: angka IDR
// finish: "matte" | "natural" | "dewy" | undefined (opsional)

export type QuizInput = {
  depth: number;
  undertone: string;
  skinType: string[];
  budgetMax: number;
  finish: string | undefined;
};

// Struktur output rekomendasi per shade.

export type Recommendation = {
  shade: ShadeWithScore;
  score: number; // 0-100, satu desimal
  reason: string; // alasan template singkat
};

// Daftat label depth per indeks 1-10.
const DEPTH_LABELS = [
  "Porcelain",
  "Fair",
  "Light",
  "Light Medium",
  "Medium",
  "Tan",
  "Deep Tan",
  "Rich",
  "Deep",
  "Espresso",
];

// Menghasilkan alasan berbasis template (PRD bagian 7 point 4).
// Contoh: "Undertone warm cocok, selisih warna kecil, formula matte cocok untuk kulit berminyak"
function generateReason(
  warnaScore: number,
  kulitScore: number,
  finishScore: number,
  undertone: string,
  shade: ShadeWithScore
): string {
  const undertoneLabel = undertone.charAt(0).toUpperCase() + undertone.slice(1);
  const depthLabel = DEPTH_LABELS[shade.depth - 1] || "";

  let reason = "";

  if (warnaScore >= 0.8) {
    reason = `Undertone ${undertoneLabel} cocok, selisih warna kecil`;
  } else if (warnaScore >= 0.5) {
    reason = `Undertone ${undertoneLabel} cocok, selisih warna sedang`;
  } else {
    reason = `Undertone ${undertoneLabel} cocok, selisih warna besar`;
  }

  if (kulitScore) {
    reason += ", jenis kulit sesuai";
  }

  if (finishScore) {
    reason += ", formula sesuai";
  }

  if (depthLabel) {
    reason += ` untuk kulit ${depthLabel}`;
  }

  return reason;
}

// Pipeline utama rekomendasi.
// Mengembalikan array of Recommendation panjang 5, sudah diurutkan descending skor.
export function recommend(
  input: QuizInput,
  shades: readonly ShadeWithScore[]
): Recommendation[] {
  // 1. Hard filter: buang shade dengan harga di atas budget_max
  // Jika price undefined, shade difilter out
  const filtered = shades.filter((s) => s.price !== undefined && s.price <= input.budgetMax);

  if (filtered.length === 0) {
    return [];
  }

  // 2. Ekstraksi warna target dari depth + undertone
  const target = labFromDepth(input.depth, input.undertone as "warm" | "cool" | "neutral" | "olive");
  const { L, a, b } = target;

  // 3. Hitung skor untuk setiap shade yang tersisa
  const results = filtered.map((shade) => {
    // a. Skor warna
    const de = deltaE76(L, a, b, shade.labL, shade.labA, shade.labB);
    const warnaScore = scoreColor(de);

    // b. Skor harga (default 0 jika price undefined, maksimal score jika 0)
    const hargaScore = shade.price !== undefined ? scoreHarga(shade.price, input.budgetMax) : 0;

    // c. Skor jenis kulit (default 0 jika skinTypes undefined)
    const kulitScore = shade.skinTypes !== undefined ? scoreKulit(input.skinType, shade.skinTypes) : 0;

    // d. Skor finish
    const finishChosen = isFinishChosen(input.finish);
    const finishScore = finishChosen ? scoreFinish(shade.finish, input.finish) : 0;

    // e. Gabungan bobot sesuai PRD 7 point 3:
    // skor = 0.50*warna + 0.20*undertone + 0.15*jenis_kulit + 0.10*harga + 0.05*finish
    //undertone dianggap "1" (sudah sesuai karena target warna dibuat dari undertone tersebut).
    let total = WEIGHTS.warna * warnaScore + // 0.50
      WEIGHTS.undertone * 1 + // 0.20
      WEIGHTS.kulit * kulitScore + // 0.15
      WEIGHTS.harga * hargaScore; // 0.10

    const hasFinish = finishChosen;
    if (hasFinish) {
      total += WEIGHTS.finish * finishScore; // 0.05
    } else {
      // normalisasi total bobot ke 0.95 (sisa 0.05 dari finish didistribusikan ulang)
      total = total / 0.95;
    }

    // f. Final score 0-100, 1 desimal
    const rawScore = Math.round(total * 100) / 100;
    const displayScore = Math.round(rawScore * 10) / 10;

    // g. Alasan
    const reason = generateReason(warnaScore, kulitScore, finishScore > 0 ? 1 : 0, input.undertone, shade);

    return { shade, score: displayScore, reason };
  });

  // 4. Urutkan descending skor, lalu tie-break berdasarkan ID shade.
  // Karena skor adalah floating point, exact ties jarang terjadi;
  // ID shade digunakan sebagai deterministik tie-break kedua.
  results.sort((a, b) => {
    // Pertama: skor numerik descending
    if (b.score !== a.score) return b.score - a.score;

    // Tie-break: ID shade (semakin kecil ID, semakin dulu urutan)
    if (a.shade.id < b.shade.id) return -1;
    if (a.shade.id > b.shade.id) return 1;
    return 0;
  });

  // 5. Ambil 5 teratas
  return results.slice(0, 5);
}

export default recommend;
