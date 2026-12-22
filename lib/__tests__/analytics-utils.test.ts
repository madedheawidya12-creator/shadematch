import { describe, expect, test } from "vitest";
import {
  buildDepthDistribution,
  buildTopMismatchedProducts,
  buildTopShades,
  calculateFeedbackRatio,
  fillMonthlyTrend,
} from "../analytics-utils";

describe("analytics-utils", () => {
  test("buildTopShades menggabungkan nama shade, mengurutkan, dan membatasi limit", () => {
    const result = buildTopShades(
      [
        { shadeId: "s1", count: 3 },
        { shadeId: "s2", count: 5 },
        { shadeId: "s3", count: 5 },
        { shadeId: "missing", count: 9 },
      ],
      [
        { id: "s1", code: "LB-F1-01", name: "Porselen", brandName: "Lumi Beauty" },
        { id: "s2", code: "VS-F1-02", name: "Gading", brandName: "Velora Studio" },
        { id: "s3", code: "AC-F1-03", name: "Beige", brandName: "Aurea Cosmetics" },
      ],
      2,
    );

    expect(result).toHaveLength(2);
    expect(result.map((item) => item.count)).toEqual([5, 5]);
    expect(result.map((item) => item.label).sort()).toEqual([
      "Aurea Cosmetics AC-F1-03",
      "Velora Studio VS-F1-02",
    ]);
    expect(result[0]).toHaveProperty("label");
  });

  test("calculateFeedbackRatio menghitung total dan persentase", () => {
    expect(
      calculateFeedbackRatio([
        { isMatch: true, count: 3 },
        { isMatch: false, count: 1 },
      ]),
    ).toEqual({
      match: 3,
      mismatch: 1,
      total: 4,
      matchPercent: 75,
      mismatchPercent: 25,
    });

    expect(calculateFeedbackRatio([])).toEqual({
      match: 0,
      mismatch: 0,
      total: 0,
      matchPercent: 0,
      mismatchPercent: 0,
    });
  });

  test("buildTopMismatchedProducts menjumlahkan per produk dan mengurutkan", () => {
    const result = buildTopMismatchedProducts(
      [
        { recommendationId: "r1", count: 2 },
        { recommendationId: "r2", count: 3 },
        { recommendationId: "r3", count: 4 },
        { recommendationId: "unknown", count: 10 },
      ],
      [
        {
          id: "r1",
          productId: "p1",
          productName: "Lumi Glow Serum Foundation",
          brandName: "Lumi Beauty",
        },
        {
          id: "r2",
          productId: "p1",
          productName: "Lumi Glow Serum Foundation",
          brandName: "Lumi Beauty",
        },
        {
          id: "r3",
          productId: "p2",
          productName: "Nuda Oil Control Foundation",
          brandName: "Nuda Skin",
        },
      ],
      5,
    );

    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ productId: "p1", count: 5 });
    expect(result[1]).toMatchObject({ productId: "p2", count: 4 });
    expect(result[0].label).toBe("Lumi Beauty — Lumi Glow Serum Foundation");
  });

  test("fillMonthlyTrend mengisi bulan kosong secara kronologis", () => {
    const now = new Date(2026, 11, 15); // Desember 2026
    const result = fillMonthlyTrend(
      [
        { month: new Date(2026, 9, 3), count: 2 }, // Okt 2026
        { month: new Date(2026, 11, 1), count: 4 }, // Des 2026
      ],
      4,
      now,
    );

    expect(result).toEqual([
      { month: "2026-09", count: 0 },
      { month: "2026-10", count: 2 },
      { month: "2026-11", count: 0 },
      { month: "2026-12", count: 4 },
    ]);
  });

  test("buildDepthDistribution melengkapi depth 1-10 dengan nol", () => {
    const result = buildDepthDistribution([
      { depth: 1, count: 2 },
      { depth: 5, count: 4 },
      { depth: 5, count: 1 },
      { depth: 12, count: 9 },
    ]);

    expect(result).toHaveLength(10);
    expect(result[0]).toEqual({ depth: 1, count: 2 });
    expect(result[4]).toEqual({ depth: 5, count: 5 });
    expect(result[9]).toEqual({ depth: 10, count: 0 });
  });
});
