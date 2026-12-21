// Konversi warna dan jarak CIELAB.
// Modul ini murni (tanpa akses database), sesuai AGENTS.md aturan 2.

// Rumus L* dari depth (PRD bagian 7):
// L* = 78 - (depth - 1) * 6.44, depth 1 = 78.0, depth 10 = 20.0

// Mengembalikan { L, a, b } dari depth (1-10) dan undertone.
export function labFromDepth(depth: number, undertone: "warm" | "cool" | "neutral" | "olive"): { L: number; a: number; b: number } {
  const L = 78 - (depth - 1) * 6.44;

  const undertoneAB: Record<"warm" | "cool" | "neutral" | "olive", { a: number; b: number }> = {
    warm: { a: 8, b: 20 },
    cool: { a: 12, b: 8 },
    neutral: { a: 9, b: 14 },
    olive: { a: 4, b: 16 },
  };

  const { a, b } = undertoneAB[undertone];
  return { L, a, b };
}

// Konversi hex -> CIELAB (D65 observer, 2°).
// Rumus standar: hex -> RGB -> linear RGB -> XYZ -> Lab.

export function hexToLab(hex: string): { L: number; a: number; b: number } {
  const cleanHex = hex.replace("#", "");

  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

  const rL = toLinear(r);
  const gL = toLinear(g);
  const bL = toLinear(b);

  const X = rL * 0.4124 + gL * 0.3576 + bL * 0.1805;
  const Y = rL * 0.2126 + gL * 0.7152 + bL * 0.0722;
  const Z = rL * 0.0193 + gL * 0.1192 + bL * 0.9505;

  const delta = 6 / 29;
  const delta3 = delta ** 3;

  const fx = (X / 0.95047) > delta3 ? Math.cbrt(X / 0.95047) : (3 * delta3) * (X / 0.95047) + 4 / 29;
  const fy = (Y / 1.0) > delta3 ? Math.cbrt(Y / 1.0) : (3 * delta3) * (Y / 1.0) + 4 / 29;
  const fz = (Z / 1.08883) > delta3 ? Math.cbrt(Z / 1.08883) : (3 * delta3) * (Z / 1.08883) + 4 / 29;

  const L = 116 * fy - 16;
  const a = 500 * (fx - fy);
  const bVal = 200 * (fy - fz);

  return { L, a, b: bVal };
}

// Delta E (CIE76): jarak Euclidean sederhana di ruang CIELAB.

export function deltaE76(l1: number, a1: number, b1: number, l2: number, a2: number, b2: number): number {
  const dL = l1 - l2;
  const da = a1 - a2;
  const db = b1 - b2;
  return Math.sqrt(dL * dL + da * da + db * db);
}

// Normalisasi skor warna ke rentang 0-1.

export function scoreColor(deltaE: number): number {
  if (deltaE <= DELTA_E.min) return 1;
  if (deltaE >= DELTA_E.max) return 0;
  return (DELTA_E.max - deltaE) / (DELTA_E.max - DELTA_E.min);
}

// Batas Delta E dalam konfigurasi.
export const DELTA_E = {
  min: 2,
  max: 20,
};

// Skala skor akhir.

export const SCORE_SCALE = {
  desimal: 1,
};

// Tie-break urutan deterministik.

export const TIE_BREAK = {
  primary: "delta-e",
  secondary: "harga",
  tertiary: "id",
};

// Konfigurasi finish opsional.

export const FINISH_OPTIONS = {
  matte: "matte",
  natural: "natural",
  dewy: "dewy",
  optional: "optional",
};
