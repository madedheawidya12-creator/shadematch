// Gaya kemasan ilustrasi produk per brand fiktif (satu sumber kebenaran).
// Modul murni tanpa akses database; brand baru dari CRUD memakai gaya default.

export type BrandStyleKey =
  | "lumi"
  | "velora"
  | "aurea"
  | "nuda"
  | "pura"
  | "default";

export type BottleShape =
  | "rounded"
  | "fluted"
  | "angular"
  | "cylinder"
  | "cushion"
  | "classic";

export type LabelStyle =
  | "luxe"
  | "editorial"
  | "ornate"
  | "minimal"
  | "plain"
  | "classic";

export type GlassFinish = "dewy" | "natural" | "matte" | "simple" | "classic";

export type BrandStyle = {
  key: BrandStyleKey;
  /** Label manusiawi untuk deskripsi/aria. */
  label: string;
  shape: BottleShape;
  capColor: string;
  capWidth: "narrow" | "regular" | "wide";
  accentColor: string;
  labelStyle: LabelStyle;
  labelBackground: string;
  labelTextColor: string;
  glassFinish: GlassFinish;
};

export const BRAND_STYLES: Record<BrandStyleKey, BrandStyle> = {
  // Lumi Beauty: dewy, premium — botol membulat dengan tutup champagne.
  lumi: {
    key: "lumi",
    label: "Lumi Beauty",
    shape: "rounded",
    capColor: "#c9a27e",
    capWidth: "regular",
    accentColor: "#b76e79",
    labelStyle: "luxe",
    labelBackground: "#fbf7f2",
    labelTextColor: "#1c1917",
    glassFinish: "dewy",
  },
  // Velora Studio: editorial, tegas — bahu miring dan label asimetris.
  velora: {
    key: "velora",
    label: "Velora Studio",
    shape: "angular",
    capColor: "#1c1917",
    capWidth: "regular",
    accentColor: "#8f4f58",
    labelStyle: "editorial",
    labelBackground: "#ffffff",
    labelTextColor: "#1c1917",
    glassFinish: "natural",
  },
  // Aurea Cosmetics: klasik ramping dengan alur vertikal dan aksen emas muda.
  aurea: {
    key: "aurea",
    label: "Aurea Cosmetics",
    shape: "fluted",
    capColor: "#b08d57",
    capWidth: "wide",
    accentColor: "#b08d57",
    labelStyle: "ornate",
    labelBackground: "#fffaf2",
    labelTextColor: "#3a2e1f",
    glassFinish: "natural",
  },
  // Nuda Skin: matte, minimal — tabung lurus dengan tutup gelap.
  nuda: {
    key: "nuda",
    label: "Nuda Skin",
    shape: "cylinder",
    capColor: "#3f3a36",
    capWidth: "narrow",
    accentColor: "#8a7f76",
    labelStyle: "minimal",
    labelBackground: "#f6efe6",
    labelTextColor: "#1c1917",
    glassFinish: "matte",
  },
  // Pura Basics: sederhana — botol pendek lebar dengan tutup putih.
  pura: {
    key: "pura",
    label: "Pura Basics",
    shape: "cushion",
    capColor: "#fbf7f2",
    capWidth: "wide",
    accentColor: "#57534e",
    labelStyle: "plain",
    labelBackground: "#ffffff",
    labelTextColor: "#1c1917",
    glassFinish: "simple",
  },
  // Default untuk brand baru yang dibuat lewat CRUD.
  default: {
    key: "default",
    label: "ShadeMatch",
    shape: "classic",
    capColor: "#1c1917",
    capWidth: "regular",
    accentColor: "#b76e79",
    labelStyle: "classic",
    labelBackground: "#fbf7f2",
    labelTextColor: "#1c1917",
    glassFinish: "classic",
  },
};

const BRAND_KEY_BY_NAME: Record<string, BrandStyleKey> = {
  "lumi beauty": "lumi",
  "velora studio": "velora",
  "aurea cosmetics": "aurea",
  "nuda skin": "nuda",
  "pura basics": "pura",
};

// Pencocokan nama brand tidak peka huruf besar/kecil & spasi tepi.
export function getBrandStyle(brandName: string): BrandStyle {
  const key = BRAND_KEY_BY_NAME[brandName.trim().toLowerCase()] ?? "default";
  return BRAND_STYLES[key];
}
