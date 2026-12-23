// Pipeline rekomendasi: filter -> skor -> top-5 -> alasan.
// Modul murni, input dari kuis dan data shade dari katalog.
// Tidak ada akses database di sini.

import { labFromDepth, deltaE76 } from "./color";
import {
  scoreColor,
  scoreHarga,
  scoreKulit,
  scoreUndertone,
  scoreFinish,
  isFinishChosen,
  WEIGHTS,
} from "./score";
import type { Shade } from "@/lib/generated/prisma/client";

// Tipe ekstend Shade dengan properti tambahan yang dibutuhkan
// oleh modul rekomendasi (harga, skinTypes, finish).
// Tipe ini digunakan oleh seed, test, dan API layer.
export type ShadeWithScore = Shade & {
  price?: number;
  skinTypes?: string[];
  finish?: string;
  category?: string;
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
  /** Filter kategori produk sebelum scoring/top-5; opsional untuk kompatibilitas evaluasi lama. */
  category?: "foundation" | "concealer";
};

// Struktur output rekomendasi per shade.

export type Recommendation = {
  shade: ShadeWithScore;
  score: number; // 0-100, satu desimal
  reason: string; // alasan template singkat
};

// Label jenis kulit pengguna untuk alasan template.
// Penting: sebut jenis kulit (oily/dry/...), bukan nama/label depth shade.
const SKIN_TYPE_LABELS: Record<string, string> = {
  oily: "berminyak (oily)",
  dry: "kering (dry)",
  combination: "kombinasi (combination)",
  normal: "normal (normal)",
  sensitive: "sensitif (sensitive)",
};

// Menghasilkan alasan berbasis template (PRD bagian 7 point 4).
// Contoh: "Undertone warm cocok, selisih warna kecil, cocok untuk jenis kulit berminyak (oily)"
function generateReason(
  warnaScore: number,
  kulitScore: number,
  finishScore: number,
  undertoneScore: number,
  undertone: string,
  inputSkinTypes: string[],
  shade: ShadeWithScore
): string {
  const undertoneLabel = undertone.charAt(0).toUpperCase() + undertone.slice(1);
  const shadeUndertoneLabel =
    shade.undertone.charAt(0).toUpperCase() +
    shade.undertone.slice(1).toLowerCase();
  const skinTypeKey = inputSkinTypes[0]?.toLowerCase() ?? "";
  const skinTypeLabel = SKIN_TYPE_LABELS[skinTypeKey] ?? skinTypeKey;

  const undertoneReason = undertoneScore > 0
    ? `Undertone ${undertoneLabel} cocok`
    : `Undertone shade ${shadeUndertoneLabel} kurang sesuai dengan ${undertoneLabel}`;

  let reason = undertoneReason;

  if (warnaScore >= 0.8) {
    reason += ", selisih warna kecil";
  } else if (warnaScore >= 0.5) {
    reason += ", selisih warna sedang";
  } else {
    reason += ", selisih warna besar";
  }

  if (kulitScore) {
    reason += skinTypeLabel
      ? `, cocok untuk jenis kulit ${skinTypeLabel}`
      : ", jenis kulit sesuai";
  }

  if (finishScore) {
    reason += ", formula sesuai";
  }

  return reason;
}

// Pipeline utama rekomendasi.
// Mengembalikan array of Recommendation panjang 5, sudah diurutkan descending skor.
export function recommend(
  input: QuizInput,
  shades: readonly ShadeWithScore[]
): Recommendation[] {
  // 1. Hard filter sebelum scoring/top-5:
  //    - kategori produk harus sesuai pilihan kuis (jika dipilih)
  //    - buang shade dengan harga di atas budget_max
  //    Jika price undefined, shade difilter out.
  const filtered = shades.filter(
    (s) =>
      s.price !== undefined &&
      s.price <= input.budgetMax &&
      (input.category === undefined ||
        s.category?.toLowerCase() === input.category.toLowerCase()),
  );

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

    // d. Skor undertone: bandingkan kategori shade dengan input (bukan konstanta 1).
    const undertoneScore = scoreUndertone(input.undertone, shade.undertone);

    // e. Skor finish
    const finishChosen = isFinishChosen(input.finish);
    const finishScore = finishChosen ? scoreFinish(shade.finish, input.finish) : 0;

    // f. Gabungan bobot sesuai PRD 7 point 3:
    // skor = 0.50*warna + 0.20*undertone + 0.15*jenis_kulit + 0.10*harga + 0.05*finish
    let total = WEIGHTS.warna * warnaScore + // 0.50
      WEIGHTS.undertone * undertoneScore + // 0.20
      WEIGHTS.kulit * kulitScore + // 0.15
      WEIGHTS.harga * hargaScore; // 0.10

    const hasFinish = finishChosen;
    if (hasFinish) {
      total += WEIGHTS.finish * finishScore; // 0.05
    } else {
      // normalisasi total bobot ke 0.95 (sisa 0.05 dari finish didistribusikan ulang)
      total = total / 0.95;
    }

    // g. Final score 0-100, satu desimal (0.93684 -> 93.7).
    const displayScore = Math.round(total * 1000) / 10;

    // h. Alasan
    const reason = generateReason(
      warnaScore,
      kulitScore,
      finishScore > 0 ? 1 : 0,
      undertoneScore,
      input.undertone,
      input.skinType,
      shade,
    );

    return { shade, score: displayScore, reason, deltaE: de };
  });

  // 4. Urutkan descending skor, lalu tie-break sesuai PRD:
  //    Delta E terkecil -> harga termurah -> ID shade (deterministik).
  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;

    if (a.deltaE !== b.deltaE) return a.deltaE - b.deltaE;

    const priceA = a.shade.price ?? Number.POSITIVE_INFINITY;
    const priceB = b.shade.price ?? Number.POSITIVE_INFINITY;
    if (priceA !== priceB) return priceA - priceB;

    if (a.shade.id < b.shade.id) return -1;
    if (a.shade.id > b.shade.id) return 1;
    return 0;
  });

  // 5. Ambil 5 teratas (buang field internal deltaE dari output)
  return results.slice(0, 5).map(({ shade, score, reason }) => ({
    shade,
    score,
    reason,
  }));
}

export default recommend;
