import {
  Category,
  Finish,
  SkinType,
  Undertone,
} from "../lib/generated/prisma/client";

// Logika pembuatan katalog dummy yang murni (tanpa akses database).
// Seed deterministik dengan seed tetap agar hasil dapat direproduksi.

export type CatalogShade = {
  code: string;
  name: string;
  hex: string;
  labL: number;
  labA: number;
  labB: number;
  undertone: Undertone;
  depth: number;
};

export type CatalogProduct = {
  name: string;
  category: Category;
  finish: Finish;
  skinTypes: SkinType[];
  price: number;
  shades: CatalogShade[];
};

export type CatalogBrand = {
  name: string;
  products: CatalogProduct[];
};

// ---------- Utilitas acak ----------

function mulberry32(seed: number) {
  let state = seed;
  return function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randRange(min: number, max: number, rand: () => number): number {
  return min + rand() * (max - min);
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function pickWeighted<T>(
  items: readonly { value: T; weight: number }[],
  rand: () => number,
): T {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = rand() * total;
  for (const item of items) {
    roll -= item.weight;
    if (roll <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

// ---------- Konversi LAB -> hex ----------
// Rumus standar CIELAB (D65) -> XYZ -> sRGB linear -> gamma -> hex.
// Dipakai agar nilai hex dan LAB di katalog selalu konsisten satu sama lain.

export function labToHex(L: number, a: number, b: number): string {
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;

  const inv = (t: number) =>
    t > 6 / 29 ? t * t * t : 3 * (6 / 29) ** 2 * (t - 4 / 29);

  const X = 0.95047 * inv(fx);
  const Y = 1.0 * inv(fy);
  const Z = 1.08883 * inv(fz);

  const r = 3.2406 * X - 1.5372 * Y - 0.4986 * Z;
  const g = -0.9689 * X + 1.8758 * Y + 0.0415 * Z;
  const bl = 0.0557 * X - 0.204 * Y + 1.057 * Z;

  const gamma = (c: number) =>
    c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  const to255 = (c: number) =>
    Math.max(0, Math.min(255, Math.round(gamma(c) * 255)));
  const hex = (c: number) => to255(c).toString(16).padStart(2, "0");

  return `#${hex(r)}${hex(g)}${hex(bl)}`;
}

// ---------- Konfigurasi katalog ----------

type ProductSeed = {
  key: string;
  name: string;
  category: Category;
  finish: Finish;
  skinTypes: SkinType[];
  price: number;
  shadeCount: number;
};

type BrandSeed = {
  prefix: string;
  name: string;
  /** Batas depth yang boleh dimiliki brand ini (untuk uji bias di laporan). */
  depthRange: [number, number];
  products: ProductSeed[];
};

export const BRAND_SEEDS: BrandSeed[] = [
  {
    prefix: "LB",
    name: "Lumi Beauty",
    // Sengaja dibatasi depth 1-7: brand premium ini tidak punya shade gelap.
    // Menjadi bahan analisis bias cakupan shade di laporan.
    depthRange: [1, 7],
    products: [
      {
        key: "LB-F1",
        name: "Lumi Glow Serum Foundation",
        category: Category.FOUNDATION,
        finish: Finish.DEWY,
        skinTypes: [SkinType.DRY, SkinType.NORMAL, SkinType.COMBINATION],
        price: 520000,
        shadeCount: 15,
      },
      {
        key: "LB-F2",
        name: "Lumi Soft Veil Foundation",
        category: Category.FOUNDATION,
        finish: Finish.NATURAL,
        skinTypes: [SkinType.NORMAL, SkinType.COMBINATION, SkinType.SENSITIVE],
        price: 470000,
        shadeCount: 11,
      },
      {
        key: "LB-C1",
        name: "Lumi Bright Concealer",
        category: Category.CONCEALER,
        finish: Finish.DEWY,
        skinTypes: [SkinType.DRY, SkinType.NORMAL],
        price: 380000,
        shadeCount: 6,
      },
    ],
  },
  {
    prefix: "VS",
    name: "Velora Studio",
    depthRange: [1, 10],
    products: [
      {
        key: "VS-F1",
        name: "Velora Skin Like Foundation",
        category: Category.FOUNDATION,
        finish: Finish.NATURAL,
        skinTypes: [
          SkinType.DRY,
          SkinType.NORMAL,
          SkinType.COMBINATION,
          SkinType.SENSITIVE,
        ],
        price: 460000,
        shadeCount: 14,
      },
      {
        key: "VS-F2",
        name: "Velora Second Skin Matte Foundation",
        category: Category.FOUNDATION,
        finish: Finish.MATTE,
        skinTypes: [SkinType.OILY, SkinType.COMBINATION],
        price: 420000,
        shadeCount: 10,
      },
      {
        key: "VS-C1",
        name: "Velora Focus Concealer",
        category: Category.CONCEALER,
        finish: Finish.NATURAL,
        skinTypes: [SkinType.NORMAL, SkinType.COMBINATION, SkinType.SENSITIVE],
        price: 340000,
        shadeCount: 7,
      },
    ],
  },
  {
    prefix: "AC",
    name: "Aurea Cosmetics",
    depthRange: [1, 10],
    products: [
      {
        key: "AC-F1",
        name: "Aurea Satin Foundation",
        category: Category.FOUNDATION,
        finish: Finish.NATURAL,
        skinTypes: [SkinType.DRY, SkinType.NORMAL, SkinType.COMBINATION],
        price: 280000,
        shadeCount: 14,
      },
      {
        key: "AC-F2",
        name: "Aurea Velvet Matte Foundation",
        category: Category.FOUNDATION,
        finish: Finish.MATTE,
        skinTypes: [SkinType.OILY, SkinType.COMBINATION],
        price: 260000,
        shadeCount: 10,
      },
      {
        key: "AC-C1",
        name: "Aurea Cover Concealer",
        category: Category.CONCEALER,
        finish: Finish.NATURAL,
        skinTypes: [
          SkinType.DRY,
          SkinType.NORMAL,
          SkinType.COMBINATION,
          SkinType.SENSITIVE,
        ],
        price: 220000,
        shadeCount: 6,
      },
    ],
  },
  {
    prefix: "NS",
    name: "Nuda Skin",
    depthRange: [1, 10],
    products: [
      {
        key: "NS-F1",
        name: "Nuda Oil Control Foundation",
        category: Category.FOUNDATION,
        finish: Finish.MATTE,
        skinTypes: [SkinType.OILY, SkinType.COMBINATION],
        price: 240000,
        shadeCount: 14,
      },
      {
        key: "NS-F2",
        name: "Nuda Breathable Foundation",
        category: Category.FOUNDATION,
        finish: Finish.NATURAL,
        skinTypes: [SkinType.NORMAL, SkinType.COMBINATION, SkinType.SENSITIVE],
        price: 220000,
        shadeCount: 10,
      },
      {
        key: "NS-C1",
        name: "Nuda Hide Concealer",
        category: Category.CONCEALER,
        finish: Finish.MATTE,
        skinTypes: [SkinType.OILY, SkinType.COMBINATION],
        price: 180000,
        shadeCount: 6,
      },
    ],
  },
  {
    prefix: "PB",
    name: "Pura Basics",
    depthRange: [1, 10],
    products: [
      {
        key: "PB-F1",
        name: "Pura Daily Matte Foundation",
        category: Category.FOUNDATION,
        finish: Finish.MATTE,
        skinTypes: [SkinType.OILY, SkinType.COMBINATION, SkinType.NORMAL],
        price: 140000,
        shadeCount: 14,
      },
      {
        key: "PB-F2",
        name: "Pura Gentle Foundation",
        category: Category.FOUNDATION,
        finish: Finish.NATURAL,
        skinTypes: [SkinType.DRY, SkinType.NORMAL, SkinType.SENSITIVE],
        price: 120000,
        shadeCount: 10,
      },
      {
        key: "PB-C1",
        name: "Pura Simple Concealer",
        category: Category.CONCEALER,
        finish: Finish.MATTE,
        skinTypes: [SkinType.NORMAL, SkinType.COMBINATION],
        price: 90000,
        shadeCount: 6,
      },
    ],
  },
];

// Jumlah shade per depth di seluruh katalog (total 153; setiap level >= 10).
export const TARGET_DEPTH_COUNTS: Record<number, number> = {
  1: 17,
  2: 17,
  3: 16,
  4: 16,
  5: 15,
  6: 15,
  7: 14,
  8: 14,
  9: 15,
  10: 14,
};

// Shade khusus Lumi Beauty (hanya depth 1-7), total 32.
const LUMI_DEPTH_COUNTS: Record<number, number> = {
  1: 5,
  2: 5,
  3: 5,
  4: 5,
  5: 4,
  6: 4,
  7: 4,
};

// Target warna kulit dari PRD bagian 7: L* menurun seiring depth.
export function targetLightness(depth: number): number {
  return 78 - (depth - 1) * 6.44;
}

// Warna dasar (a*, b*) per undertone, sesuai tabel PRD bagian 7.
const UNDERTONE_AB: Record<Undertone, { a: number; b: number }> = {
  [Undertone.WARM]: { a: 8, b: 20 },
  [Undertone.COOL]: { a: 12, b: 8 },
  [Undertone.NEUTRAL]: { a: 9, b: 14 },
  [Undertone.OLIVE]: { a: 4, b: 16 },
};

const UNDERTONE_WEIGHTS: readonly { value: Undertone; weight: number }[] = [
  { value: Undertone.WARM, weight: 0.3 },
  { value: Undertone.NEUTRAL, weight: 0.3 },
  { value: Undertone.COOL, weight: 0.22 },
  { value: Undertone.OLIVE, weight: 0.18 },
];

const DEPTH_LABELS = [
  "Porcelain",
  "Fair",
  "Light",
  "Light Medium",
  "Medium",
  "Tan",
  "Deep Tan",
  "Rich",
  "Deep",
  "Espresso",
];

function makeDepthList(counts: Record<number, number>): number[] {
  const list: number[] = [];
  for (const [depth, count] of Object.entries(counts)) {
    for (let i = 0; i < count; i++) list.push(Number(depth));
  }
  return list;
}

/** Bagi daftar depth ke beberapa brand secara bergiliran sesuai kuota. */
function dealDepths(
  depths: number[],
  quotas: number[],
  rand: () => number,
): number[][] {
  const hands: number[][] = quotas.map(() => []);
  const bag = shuffle([...depths], rand);
  let brandIndex = 0;
  while (bag.length > 0) {
    if (hands[brandIndex].length < quotas[brandIndex]) {
      hands[brandIndex].push(bag.pop()!);
    }
    brandIndex = (brandIndex + 1) % quotas.length;
  }
  return hands;
}

function buildShadeSpec(
  productKey: string,
  index: number,
  depth: number,
  rand: () => number,
): CatalogShade {
  const undertone = pickWeighted(UNDERTONE_WEIGHTS, rand);
  const { a: baseA, b: baseB } = UNDERTONE_AB[undertone];

  // Warna shade mengelilingi target warna kulit untuk depth tersebut,
  // dengan sedikit variasi agar tidak identik satu sama lain.
  const labL = Math.max(
    15,
    Math.min(92, round1(targetLightness(depth) + randRange(-2.2, 2.2, rand))),
  );
  const chromaBoost = (depth - 5) * 0.5;
  const labA = Math.max(
    1,
    round1(baseA + (depth - 5) * 0.2 + randRange(-1.2, 1.2, rand)),
  );
  const labB = Math.max(
    2,
    round1(baseB + chromaBoost + randRange(-1.8, 1.8, rand)),
  );

  const undertoneLabel = undertone.charAt(0) + undertone.slice(1).toLowerCase();

  return {
    code: `${productKey}-${String(index + 1).padStart(2, "0")}`,
    name: `${DEPTH_LABELS[depth - 1]} ${undertoneLabel}`,
    hex: labToHex(labL, labA, labB),
    labL,
    labA,
    labB,
    undertone,
    depth,
  };
}

// ---------- Validasi distribusi (gagal keras jika PRD dilanggar) ----------

export type DistributionShade = { depth: number; undertone: Undertone };

export function assertDistribution(
  catalog: { brandName: string; shades: DistributionShade[] }[],
): void {
  const allShades = catalog.flatMap((brand) => brand.shades);
  const errors: string[] = [];

  if (allShades.length < 150 || allShades.length > 175) {
    errors.push(`Total shade ${allShades.length}, harus 150-175.`);
  }

  for (const brand of catalog) {
    if (brand.shades.length < 30 || brand.shades.length > 35) {
      errors.push(
        `Brand ${brand.brandName} punya ${brand.shades.length} shade, harus 30-35.`,
      );
    }
  }

  const perDepth = new Map<number, number>();
  const perUndertone = new Map<Undertone, number>();
  for (const shade of allShades) {
    perDepth.set(shade.depth, (perDepth.get(shade.depth) ?? 0) + 1);
    perUndertone.set(
      shade.undertone,
      (perUndertone.get(shade.undertone) ?? 0) + 1,
    );
  }

  for (let depth = 1; depth <= 10; depth++) {
    const count = perDepth.get(depth) ?? 0;
    if (count < 10) errors.push(`Depth ${depth} hanya punya ${count} shade (<10).`);
  }

  for (const undertone of Object.values(Undertone)) {
    if ((perUndertone.get(undertone) ?? 0) === 0) {
      errors.push(`Undertone ${undertone} tidak terwakili.`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Distribusi katalog tidak valid:\n- ${errors.join("\n- ")}`);
  }
}

// ---------- Builder katalog lengkap ----------

export function buildCatalog(seed = 20261220): CatalogBrand[] {
  const rand = mulberry32(seed);

  const lumiDepths = shuffle(makeDepthList(LUMI_DEPTH_COUNTS), rand);

  const remainingCounts: Record<number, number> = {};
  for (let depth = 1; depth <= 10; depth++) {
    const target = TARGET_DEPTH_COUNTS[depth];
    const usedByLumi = LUMI_DEPTH_COUNTS[depth] ?? 0;
    remainingCounts[depth] = target - usedByLumi;
  }

  const otherQuotas = BRAND_SEEDS.slice(1).map((brand) =>
    brand.products.reduce((sum, product) => sum + product.shadeCount, 0),
  );
  const dealtDepths = [
    lumiDepths,
    ...dealDepths(makeDepthList(remainingCounts), otherQuotas, rand),
  ];

  return BRAND_SEEDS.map((brandSeed, brandIndex) => {
    const depthsForBrand = dealtDepths[brandIndex];
    let depthCursor = 0;

    const products: CatalogProduct[] = brandSeed.products.map((productSeed) => {
      const shades: CatalogShade[] = [];
      for (let i = 0; i < productSeed.shadeCount; i++) {
        const depth = depthsForBrand[depthCursor++];
        if (
          depth === undefined ||
          depth < brandSeed.depthRange[0] ||
          depth > brandSeed.depthRange[1]
        ) {
          throw new Error(
            `Depth di luar rentang brand ${brandSeed.name}: ${depth}`,
          );
        }
        shades.push(buildShadeSpec(productSeed.key, i, depth, rand));
      }
      return {
        name: productSeed.name,
        category: productSeed.category,
        finish: productSeed.finish,
        skinTypes: productSeed.skinTypes,
        price: productSeed.price,
        shades,
      };
    });

    if (depthCursor !== depthsForBrand.length) {
      throw new Error(
        `Kuota depth brand ${brandSeed.name} tidak terpakai seluruhnya.`,
      );
    }

    return { name: brandSeed.name, products };
  });
}
