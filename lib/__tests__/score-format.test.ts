import { describe, expect, test } from "vitest";
import { formatScore, normalizeScore } from "../score-format";

describe("score-format", () => {
  test("mengonversi skor 0-1 dari recommender ke skala 0-100", () => {
    expect(normalizeScore(0.8)).toBe(80);
    expect(formatScore(0.8)).toBe("80.0");
  });

  test("membulatkan ke satu desimal", () => {
    expect(normalizeScore(0.8567)).toBe(85.7);
    expect(formatScore(0.8567)).toBe("85.7");
  });

  test("nilai yang sudah 0-100 tidak dikali lagi", () => {
    expect(normalizeScore(80)).toBe(80);
    expect(formatScore(80)).toBe("80.0");
    expect(formatScore(85.55)).toBe("85.6");
  });

  test("nilai di luar rentang di-clamp 0-100 dan nilai tidak valid jadi 0", () => {
    expect(normalizeScore(120)).toBe(100);
    expect(normalizeScore(-5)).toBe(0);
    expect(formatScore(Number.NaN)).toBe("0.0");
    expect(formatScore(0)).toBe("0.0");
    expect(formatScore(1)).toBe("100.0");
  });
});
