import { describe, expect, test } from "vitest";
import {
  brandSchema,
  brandUpdateSchema,
  productSchema,
  productUpdateSchema,
  shadeSchema,
  shadeUpdateSchema,
} from "../validators";

describe("validators CRUD admin - brand", () => {
  test("brandSchema menolak nama kosong dan menerima nama valid", () => {
    expect(brandSchema.safeParse({ name: "   " }).success).toBe(false);
    expect(brandSchema.safeParse({ name: "Lumi Beauty" }).success).toBe(true);
  });

  test("brandUpdateSchema membutuhkan id", () => {
    expect(brandSchema.safeParse({ name: "Lumi Beauty" }).success).toBe(true);
    expect(brandUpdateSchema.safeParse({ name: "Lumi Beauty" }).success).toBe(false);
    expect(
      brandUpdateSchema.safeParse({ id: "b1", name: "Lumi Beauty" }).success,
    ).toBe(true);
  });
});

describe("validators CRUD admin - product", () => {
  const validProduct = {
    brandId: "b1",
    name: "Lumi Glow Serum Foundation",
    category: "FOUNDATION",
    price: "450000",
    finish: "DEWY",
    skinTypes: ["DRY", "NORMAL"],
  };

  test("productSchema menerima input valid dan mengubah harga jadi angka", () => {
    const parsed = productSchema.safeParse(validProduct);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.price).toBe(450000);
    }
  });

  test("productSchema menolak harga nol, negatif, atau desimal", () => {
    expect(productSchema.safeParse({ ...validProduct, price: "0" }).success).toBe(false);
    expect(productSchema.safeParse({ ...validProduct, price: "-100" }).success).toBe(false);
    expect(productSchema.safeParse({ ...validProduct, price: "100.5" }).success).toBe(false);
  });

  test("productSchema memvalidasi enum, nama, dan minimal satu skinType", () => {
    expect(productSchema.safeParse({ ...validProduct, category: "OTHER" }).success).toBe(false);
    expect(productSchema.safeParse({ ...validProduct, finish: "GLOSSY" }).success).toBe(false);
    expect(productSchema.safeParse({ ...validProduct, name: "  " }).success).toBe(false);
    expect(productSchema.safeParse({ ...validProduct, skinTypes: [] }).success).toBe(false);
    expect(productSchema.safeParse({ ...validProduct, skinTypes: ["UNKNOWN"] }).success).toBe(false);
  });

  test("productUpdateSchema membutuhkan id", () => {
    expect(productUpdateSchema.safeParse(validProduct).success).toBe(false);
    expect(
      productUpdateSchema.safeParse({ ...validProduct, id: "p1" }).success,
    ).toBe(true);
  });
});

describe("validators CRUD admin - shade", () => {
  const validShade = {
    productId: "p1",
    code: "LB-F1-01",
    name: "Porselen",
    hex: "#C9A88A",
    undertone: "WARM",
    depth: "5",
  };

  test("shadeSchema menerima input valid dan mengubah depth jadi angka", () => {
    const parsed = shadeSchema.safeParse(validShade);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.depth).toBe(5);
    }
  });

  test("shadeSchema menolak format hex yang salah", () => {
    expect(shadeSchema.safeParse({ ...validShade, hex: "C9A88A" }).success).toBe(false);
    expect(shadeSchema.safeParse({ ...validShade, hex: "#C9A88" }).success).toBe(false);
    expect(shadeSchema.safeParse({ ...validShade, hex: "#GGGGGG" }).success).toBe(false);
    expect(shadeSchema.safeParse({ ...validShade, hex: "#c9a88a" }).success).toBe(true);
  });

  test("shadeSchema menolak depth di luar 1-10", () => {
    expect(shadeSchema.safeParse({ ...validShade, depth: "0" }).success).toBe(false);
    expect(shadeSchema.safeParse({ ...validShade, depth: "11" }).success).toBe(false);
    expect(shadeSchema.safeParse({ ...validShade, depth: "5.5" }).success).toBe(false);
  });

  test("shadeSchema memvalidasi undertone, kode, nama, dan productId", () => {
    expect(shadeSchema.safeParse({ ...validShade, undertone: "PINK" }).success).toBe(false);
    expect(shadeSchema.safeParse({ ...validShade, code: "  " }).success).toBe(false);
    expect(shadeSchema.safeParse({ ...validShade, name: "  " }).success).toBe(false);
    expect(shadeSchema.safeParse({ ...validShade, productId: "" }).success).toBe(false);
  });

  test("shadeUpdateSchema membutuhkan id", () => {
    expect(shadeUpdateSchema.safeParse(validShade).success).toBe(false);
    expect(
      shadeUpdateSchema.safeParse({ ...validShade, id: "s1" }).success,
    ).toBe(true);
  });
});
