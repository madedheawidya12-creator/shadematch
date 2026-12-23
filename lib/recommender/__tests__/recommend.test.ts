// eslint-disable @typescript-eslint/ban-ts-comment
/// <reference types="vitest" />
import {
  deltaE76,
  labFromDepth,
  labToHex,
  hexToLab,
  scoreColor,
  DELTA_E,
} from "../color";
import {
  scoreColor as scoreColorFn,
  scoreHarga,
  scoreKulit,
  scoreUndertone,
  scoreFinish,
  isFinishChosen,
  computeSubtotal,
  finalizeScore,
} from "../score";
import { recommend, type QuizInput, type ShadeWithScore } from "../recommend";

describe("color.ts - konversi dan Delta E", () => {
  test("labFromDepth menghasilkan L menurun seiring depth", () => {
    // depth 1 = 78.0, depth 10 = 20.0 secara aproksimasi
    expect(labFromDepth(1, "warm").L).toBeCloseTo(78, 1);
    expect(labFromDepth(10, "warm").L).toBeCloseTo(20, 1);
  });

  test("scoreColor: DE <= min → 1", () => {
    expect(scoreColorFn(1)).toBe(1);
    expect(scoreColorFn(0)).toBe(1);
  });

  test("scoreColor: DE >= max → 0", () => {
    expect(scoreColorFn(21)).toBe(0);
    expect(scoreColorFn(100)).toBe(0);
  });

  test("scoreColor: antar nilai linear", () => {
    const mid = (DELTA_E.min + DELTA_E.max) / 2; // 11
    const s = scoreColorFn(mid);
    expect(s).toBeCloseTo(0.5, 2);
  });

  test("DELTA_E min/max sesuai spek", () => {
    expect(DELTA_E.min).toBe(2);
    expect(DELTA_E.max).toBe(20);
  });

  test("labToHex menghasilkan hex valid dan konsisten dengan hexToLab", () => {
    const white = labToHex(100, 0, 0);
    const black = labToHex(0, 0, 0);
    expect(white).toMatch(/^#[0-9a-f]{6}$/);
    expect(black).toMatch(/^#[0-9a-f]{6}$/);
    expect(white).toBe("#ffffff");
    expect(black).toBe("#000000");

    const hex = labToHex(52.2, 9, 14);
    const roundTrip = hexToLab(hex);
    expect(roundTrip.L).toBeCloseTo(52.2, 0);
    expect(roundTrip.a).toBeCloseTo(9, 0);
    expect(roundTrip.b).toBeCloseTo(14, 0);
  });
});

describe("score.ts - fungsi skor", () => {
  test("scoreHarga: price di bawah budget → skor > 0", () => {
    expect(scoreHarga(100000, 200000)).toBeGreaterThan(0);
    expect(scoreHarga(100000, 200000)).toBeCloseTo(0.5, 2);
  });

  test("scoreHarga: price >= budget → 0", () => {
    expect(scoreHarga(200000, 200000)).toBe(0);
    expect(scoreHarga(300000, 200000)).toBe(0);
  });

  test("scoreKulit: ada overlap → 1", () => {
    expect(
      scoreKulit(["oily", "combination"], ["oily", "normal"]),
    ).toBe(1);
  });

  test("scoreKulit: tidak ada overlap → 0", () => {
    expect(scoreKulit(["dry"], ["oily"])).toBe(0);
  });

  test("scoreUndertone: cocok case-insensitive → 1, beda kategori → 0", () => {
    expect(scoreUndertone("warm", "WARM")).toBe(1);
    expect(scoreUndertone("Warm", "warm")).toBe(1);
    expect(scoreUndertone("warm", "NEUTRAL")).toBe(0);
    expect(scoreUndertone("neutral", "OLIVE")).toBe(0);
  });

  test("scoreFinish: finish match → 1", () => {
    expect(scoreFinish("matte", "matte")).toBe(1);
  });

  test("scoreFinish: finish tidak match → 0", () => {
    expect(scoreFinish("natural", "matte")).toBe(0);
  });

  test("scoreFinish: user tidak memilih → 0", () => {
    expect(scoreFinish("matte", undefined)).toBe(0);
    expect(scoreFinish(undefined, "matte")).toBe(0);
  });

  test("isFinishChosen: true untuk pilihan valid", () => {
    expect(isFinishChosen("matte")).toBe(true);
    expect(isFinishChosen("natural")).toBe(true);
    expect(isFinishChosen("dewy")).toBe(true);
    expect(isFinishChosen("other")).toBe(false);
    expect(isFinishChosen(undefined)).toBe(false);
  });
});

describe("recommend.ts - pipeline rekomendasi", () => {
  // Buat shade dummy dengan properti lengkap (termasuk price, skinTypes, finish)
  // agar kompatibel dengan tipe ShadeWithScore.
  const makeShade = (overrides: Partial<ShadeWithScore> = {}): ShadeWithScore => ({
    id: "s1",
    productId: "p1",
    code: "C01",
    name: "Test Shade",
    hex: "#ffdead",
    labL: 85,
    labA: 10,
    labB: 15,
    undertone: "WARM",
    depth: 5,
    createdAt: new Date(),
    skinTypes: ["normal"],
    finish: "natural",
    price: 200000,
    ...overrides,
  });

  const defaultShades: ShadeWithScore[] = [makeShade(), makeShade({ code: "C02" })];

  test("recommend: mengembalikan array panjang 5 (atau kurang jika shade sedikit)", () => {
    const input: QuizInput = {
      depth: 5,
      undertone: "warm",
      skinType: ["normal"],
      budgetMax: 500000,
      finish: "natural",
    };
    const result = recommend(input, defaultShades);
    expect(result).toHaveLength(2); // hanya 2 shade
    result.forEach((r) => {
      expect(r).toHaveProperty("shade");
      expect(r).toHaveProperty("score");
      expect(r).toHaveProperty("reason");
      expect(typeof r.score).toBe("number");
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(100);
    });
  });

  test("recommend: filter harga - shade di atas budget dikeluarkan", () => {
    const input: QuizInput = {
      depth: 5,
      undertone: "warm",
      skinType: ["normal"],
      budgetMax: 200000, // hanya shade 200k yang lolos
      finish: undefined,
    };
    const result = recommend(input, [
      makeShade({ price: 100000 }),
      makeShade({ price: 300000 }), // di atas budget, harus dikeluarkan
    ]);
    // Hanya shade 100k yang harus muncul; shade 300k harus difilter
    expect(result.length).toBe(1);
    expect(result[0].shade.price).toBe(100000);
  });

  test("recommend: tie-break urutan deterministik", () => {
    // Buat shade dengan skor sama tetapi price berbeda
    const shadeA = makeShade({ price: 100000, labL: 85, labA: 10, labB: 15 });
    const shadeB = makeShade({ price: 200000, labL: 85, labA: 10, labB: 15 });

    const input: QuizInput = {
      depth: 5,
      undertone: "warm",
      skinType: ["normal"],
      budgetMax: 500000,
      finish: "natural",
    };
    const result = recommend(input, [shadeA, shadeB]);

    // Harga termurah (100k) harus lebih tinggi/ditempatkan lebih dulu
    expect(result[0].shade.price).toBe(100000);
    expect(result[1].shade.price).toBe(200000);
  });

  test("recommend: semua komponen skor valid", () => {
    const input: QuizInput = {
      depth: 5,
      undertone: "neutral",
      skinType: ["combination"],
      budgetMax: 300000,
      finish: "matte",
    };
    const shadeWithAll: ShadeWithScore = makeShade({
      price: 250000,
      skinTypes: ["combination"],
      finish: "matte",
    });
    const result = recommend(input, [shadeWithAll]);
    expect(result.length).toBe(1);
    const r = result[0];
    // score harusnya antara 0-100
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(100);
    // reason harus berisi teks
    expect(typeof r.reason).toBe("string");
    expect(r.reason.length).toBeGreaterThan(0);
  });

  test("recommend: undertone beda tidak dapat bobot penuh dan alasan tidak mengklaim cocok", () => {
    const target = labFromDepth(2, "warm");
    const base = {
      labL: target.L,
      labA: target.a,
      labB: target.b,
      price: 400000,
      skinTypes: ["dry"],
      finish: "natural",
      depth: 5,
    };
    const input: QuizInput = {
      depth: 2,
      undertone: "warm",
      skinType: ["dry"],
      budgetMax: 500000,
      finish: undefined,
    };
    const warm = makeShade({ ...base, id: "warm", undertone: "WARM" });
    const neutral = makeShade({ ...base, id: "neutral", undertone: "NEUTRAL" });

    const result = recommend(input, [warm, neutral]);
    expect(result).toHaveLength(2);
    expect(result[0].shade.id).toBe("warm");
    expect(result[0].score).toBeGreaterThan(result[1].score);
    expect(result[0].reason).toContain("Undertone Warm cocok");
    expect(result[1].reason).toContain(
      "Undertone shade Neutral kurang sesuai dengan Warm",
    );
    expect(result[1].reason).not.toContain("Undertone Warm cocok");
  });

  test("recommend: skor 0-100 satu desimal tidak dibulatkan ke kelipatan 10", () => {
    const target = labFromDepth(2, "warm");
    const shade = makeShade({
      id: "decimal",
      undertone: "WARM",
      labL: target.L,
      labA: target.a,
      labB: target.b,
      price: 300000,
      skinTypes: ["dry"],
      finish: "natural",
      depth: 2,
    });
    const input: QuizInput = {
      depth: 2,
      undertone: "warm",
      skinType: ["dry"],
      budgetMax: 500000,
      finish: undefined,
    };

    const [result] = recommend(input, [shade]);
    // total = 0.50 + 0.20 + 0.15 + 0.10*(1 - 300000/500000) = 0.89
    // dinormalisasi /0.95 = 0.936842... -> 93.7
    expect(result.score).toBe(93.7);
    expect(result.score % 10).not.toBe(0);
  });

  test("recommend: tie-break skor sama memilih Delta E terkecil sebelum ID", () => {
    const target = labFromDepth(2, "warm");
    const common = {
      undertone: "WARM" as const,
      labA: target.a,
      labB: target.b,
      price: 300000,
      skinTypes: ["dry"],
      finish: "natural",
      depth: 2,
    };
    const input: QuizInput = {
      depth: 2,
      undertone: "warm",
      skinType: ["dry"],
      budgetMax: 500000,
      finish: undefined,
    };
    // Keduanya Delta E <= 2 sehingga skor warna sama-sama 1 dan skor akhir sama.
    const far = makeShade({ ...common, id: "a-far", labL: target.L + 1.5 });
    const near = makeShade({ ...common, id: "z-near", labL: target.L });

    const result = recommend(input, [far, near]);
    expect(result[0].score).toBe(result[1].score);
    expect(result[0].shade.id).toBe("z-near");
  });

  test("recommend: alasan template menyebut jenis kulit pengguna, bukan label depth shade", () => {
    const target = labFromDepth(2, "warm");
    const shade = makeShade({
      id: "dry-skin",
      undertone: "WARM",
      labL: target.L,
      labA: target.a,
      labB: target.b,
      price: 200000,
      skinTypes: ["dry"],
      finish: "matte",
      depth: 5,
      name: "Fair Warm",
    });
    const input: QuizInput = {
      depth: 2,
      undertone: "warm",
      skinType: ["dry"],
      budgetMax: 500000,
      finish: "matte",
    };

    const [result] = recommend(input, [shade]);
    expect(result.reason).toContain("kering (dry)");
    expect(result.reason).not.toContain("Medium");
    expect(result.reason).not.toContain("Fair Warm");
  });

  test("recommend: filter kategori diterapkan sebelum top-5", () => {
    const target = labFromDepth(2, "warm");
    const common = {
      undertone: "WARM" as const,
      labL: target.L,
      labA: target.a,
      labB: target.b,
      skinTypes: ["dry"],
      finish: "natural",
      depth: 2,
    };
    // 5 foundation dengan warna dan harga ideal; tanpa filter kategori semuanya akan mengalahkan concealer.
    const foundations = Array.from({ length: 5 }, (_, index) =>
      makeShade({
        ...common,
        id: `foundation-${index}`,
        code: `F-${index}`,
        category: "foundation",
        price: 100000,
      }),
    );
    const concealer = makeShade({
      ...common,
      id: "concealer-1",
      code: "C-1",
      category: "concealer",
      labL: target.L + 15,
      price: 450000,
      skinTypes: ["oily"],
      finish: "matte",
    });
    const input: QuizInput = {
      category: "concealer",
      depth: 2,
      undertone: "warm",
      skinType: ["dry"],
      budgetMax: 500000,
      finish: undefined,
    };

    const result = recommend(input, [...foundations, concealer]);
    expect(result).toHaveLength(1);
    expect(result[0].shade.id).toBe("concealer-1");
    expect(result[0].shade.category).toBe("concealer");
  });

  test("recommend: tie-break skor dan Delta E sama memilih harga termurah sebelum ID", () => {
    const target = labFromDepth(2, "warm");
    const common = {
      undertone: "WARM" as const,
      labL: target.L,
      labA: target.a,
      labB: target.b,
      skinTypes: ["dry"],
      finish: "natural",
      depth: 2,
    };
    const input: QuizInput = {
      depth: 2,
      undertone: "warm",
      skinType: ["dry"],
      budgetMax: 1_000_000_000,
      finish: undefined,
    };
    // Budget sangat besar membuat selisih harga kecil tidak mengubah skor setelah pembulatan.
    const expensive = makeShade({ ...common, id: "a-expensive", price: 200000 });
    const cheap = makeShade({ ...common, id: "z-cheap", price: 100000 });

    const result = recommend(input, [expensive, cheap]);
    expect(result[0].score).toBe(result[1].score);
    expect(result[0].shade.id).toBe("z-cheap");
  });
});