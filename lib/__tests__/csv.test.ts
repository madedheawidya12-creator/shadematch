import { describe, expect, test } from "vitest";
import { buildFeedbackCsv, csvEscapeCell } from "../csv";

describe("csv", () => {
  test("mencegah CSV injection untuk sel berawalan = + - @", () => {
    expect(csvEscapeCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(csvEscapeCell("+1+1")).toBe("'+1+1");
    expect(csvEscapeCell("-2")).toBe("'-2");
    expect(csvEscapeCell("@cmd")).toBe("'@cmd");
  });

  test("escape koma, kutip, dan baris baru dengan benar", () => {
    expect(csvEscapeCell("halo, dunia")).toBe('"halo, dunia"');
    expect(csvEscapeCell('kata "kutip"')).toBe('"kata ""kutip"""');
    expect(csvEscapeCell("baris1\nbaris2")).toBe('"baris1\nbaris2"');
    expect(csvEscapeCell("=HYPERLINK(\"x\",\"y\")")).toBe(
      '"\'=HYPERLINK(""x"",""y"")"',
    );
  });

  test("nilai null/undefined menjadi sel kosong", () => {
    expect(csvEscapeCell(null)).toBe("");
    expect(csvEscapeCell(undefined)).toBe("");
  });

  test("buildFeedbackCsv memakai header kolom yang benar dan tanpa data user", () => {
    const csv = buildFeedbackCsv([
      {
        createdAt: new Date("2026-12-22T08:00:00.000Z"),
        brand: "Lumi Beauty",
        product: "Lumi Glow Serum Foundation",
        shadeCode: "LB-F1-01",
        shadeName: "Porselen",
        depth: 2,
        undertone: "WARM",
        isMatch: true,
        note: "cocok, sedikit hangat",
      },
      {
        createdAt: new Date("2026-12-22T09:00:00.000Z"),
        brand: "Nuda Skin",
        product: "Nuda Hide Concealer",
        shadeCode: "NS-C1-01",
        shadeName: "Medium Cool",
        depth: 5,
        undertone: "COOL",
        isMatch: false,
        note: null,
      },
    ]);

    const lines = csv.split("\r\n");
    expect(lines[0]).toBe(
      "tanggal,brand,produk,kode shade,nama shade,depth profil,undertone profil,isMatch,catatan",
    );
    expect(lines[1]).toBe(
      '2026-12-22T08:00:00.000Z,Lumi Beauty,Lumi Glow Serum Foundation,LB-F1-01,Porselen,2,WARM,true,"cocok, sedikit hangat"',
    );
    expect(lines[2]).toBe(
      "2026-12-22T09:00:00.000Z,Nuda Skin,Nuda Hide Concealer,NS-C1-01,Medium Cool,5,COOL,false,",
    );
    expect(csv.toLowerCase()).not.toContain("email");
    expect(csv.toLowerCase()).not.toContain("password");
  });
});
