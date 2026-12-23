import { describe, expect, test } from "vitest";
import { formatScore, normalizeScore } from "../score-format";

describe("score-format", () => {
  test("menerima skor 0-100 dari recommender tanpa mengalikan lagi", () => {
    expect(normalizeScore(92)).toBe(92);
    expect(formatScore(92)).toBe("92.0");
  });

  test("membulatkan ke satu desimal tanpa menghilangkan presisi", () => {
    expect(normalizeScore(81.26)).toBe(81.3);
    expect(formatScore(81.26)).toBe("81.3");
    expect(formatScore(93.7)).toBe("93.7");
  });

  test("nilai di luar rentang di-clamp 0-100 dan nilai tidak valid jadi 0", () => {
    expect(normalizeScore(120)).toBe(100);
    expect(normalizeScore(-5)).toBe(0);
    expect(formatScore(Number.NaN)).toBe("0.0");
    expect(formatScore(0)).toBe("0.0");
    // Skor rendah 1 tetap 1/100, bukan dianggap skala 0-1 menjadi 100.
    expect(formatScore(1)).toBe("1.0");
    expect(formatScore(1.4)).toBe("1.4");
  });
});
