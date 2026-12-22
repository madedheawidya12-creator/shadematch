import { describe, expect, test } from "vitest";
import { hexToLab } from "../recommender/color";

describe("hexToLab", () => {
  test("putih menghasilkan L* mendekati 100 dan a*/b* mendekati 0", () => {
    const lab = hexToLab("#ffffff");
    expect(lab.L).toBeCloseTo(100, 1);
    expect(lab.a).toBeCloseTo(0, 1);
    expect(lab.b).toBeCloseTo(0, 1);
  });

  test("hitam menghasilkan L* mendekati 0", () => {
    const lab = hexToLab("#000000");
    expect(lab.L).toBeCloseTo(0, 1);
    expect(lab.a).toBeCloseTo(0, 1);
    expect(lab.b).toBeCloseTo(0, 1);
  });

  test("hex shade foundation menghasilkan LAB dalam rentang wajar dan deterministik", () => {
    const lab = hexToLab("#c9a88a");
    expect(lab.L).toBeGreaterThan(0);
    expect(lab.L).toBeLessThan(100);
    expect(Number.isFinite(lab.a)).toBe(true);
    expect(Number.isFinite(lab.b)).toBe(true);
    expect(hexToLab("#c9a88a")).toEqual(lab);
  });
});
