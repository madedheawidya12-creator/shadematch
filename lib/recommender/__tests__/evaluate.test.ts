import { describe, expect, test } from "vitest";
import {
  evaluateProfiles,
  hitRateAtK,
  mrr,
  precisionAtK,
} from "../evaluate";

describe("evaluate.ts - metrik evaluasi", () => {
  const recommended = ["s1", "s2", "s3", "s4", "s5", "s6"];

  test("hitRateAtK: 1 jika minimal satu relevan ada di top-K", () => {
    expect(hitRateAtK(recommended, ["s3", "x"], 5)).toBe(1);
    expect(hitRateAtK(recommended, ["s5"], 5)).toBe(1);
    expect(hitRateAtK(recommended, ["s6"], 5)).toBe(0); // di luar top-5
    expect(hitRateAtK(recommended, ["x", "y"], 5)).toBe(0);
  });

  test("precisionAtK: jumlah relevan di top-K dibagi K", () => {
    expect(precisionAtK(recommended, ["s1", "s3"], 5)).toBeCloseTo(2 / 5);
    expect(precisionAtK(recommended, ["s1", "s2", "s3", "s4", "s5"], 5)).toBe(1);
    expect(precisionAtK(["s1"], ["s1"], 5)).toBeCloseTo(1 / 5);
    expect(precisionAtK(recommended, ["x"], 5)).toBe(0);
  });

  test("mrr: 1/rank relevan pertama di top-K", () => {
    expect(mrr(recommended, ["s1"], 5)).toBe(1);
    expect(mrr(recommended, ["s2"], 5)).toBe(0.5);
    expect(mrr(recommended, ["s3"], 5)).toBeCloseTo(1 / 3);
    expect(mrr(recommended, ["s6"], 5)).toBe(0); // di luar top-5
    expect(mrr(recommended, ["x"], 5)).toBe(0);
  });

  test("evaluateProfiles merata-ratakan metrik lintas profil", () => {
    const metrics = evaluateProfiles([
      { recommended: ["s1", "s2"], relevant: ["s1"] }, // hit 1, prec 1/5, mrr 1
      { recommended: ["s1", "s2"], relevant: ["s2"] }, // hit 1, prec 1/5, mrr 0.5
      { recommended: ["s1", "s2"], relevant: ["s9"] }, // hit 0, prec 0, mrr 0
    ]);

    expect(metrics.hitRate).toBeCloseTo(2 / 3);
    expect(metrics.precision).toBeCloseTo(2 / 3 / 5);
    expect(metrics.mrr).toBeCloseTo((1 + 0.5 + 0) / 3);
  });

  test("evaluateProfiles mengembalikan nol untuk daftar kosong", () => {
    expect(evaluateProfiles([])).toEqual({
      hitRate: 0,
      precision: 0,
      mrr: 0,
    });
  });
});
