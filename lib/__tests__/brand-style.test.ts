import { describe, expect, test } from "vitest";
import { BRAND_STYLES, getBrandStyle } from "../brand-style";

describe("brand-style", () => {
  test("memetakan lima brand fiktif ke gaya kemasannya", () => {
    expect(getBrandStyle("Lumi Beauty").key).toBe("lumi");
    expect(getBrandStyle("Velora Studio").key).toBe("velora");
    expect(getBrandStyle("Aurea Cosmetics").key).toBe("aurea");
    expect(getBrandStyle("Nuda Skin").key).toBe("nuda");
    expect(getBrandStyle("Pura Basics").key).toBe("pura");
  });

  test("tidak peka huruf besar/kecil dan spasi tepi", () => {
    expect(getBrandStyle("  lumi beauty ").key).toBe("lumi");
    expect(getBrandStyle("NUDA SKIN").key).toBe("nuda");
  });

  test("brand baru/tidak dikenal memakai gaya default", () => {
    expect(getBrandStyle("Brand Baru CRUD").key).toBe("default");
    expect(getBrandStyle("")).toBe(BRAND_STYLES.default);
  });

  test("setiap gaya memiliki bentuk, warna tutup, aksen, dan gaya label", () => {
    for (const style of Object.values(BRAND_STYLES)) {
      expect(style.shape).toBeTruthy();
      expect(style.capColor).toMatch(/^#[0-9a-f]{6}$/i);
      expect(style.accentColor).toMatch(/^#[0-9a-f]{6}$/i);
      expect(style.labelStyle).toBeTruthy();
    }
  });
});
