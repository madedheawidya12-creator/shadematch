import fs from "node:fs";
import path from "node:path";
import { buildCatalog } from "../prisma/seed-data";
import { deltaE76, labFromDepth } from "../lib/recommender/color";
import type { TestProfile, TestProfilesFile } from "../lib/evaluation-schema";

// Generator 150 profil uji dummy deterministik (seed tetap 42).
// Profil ini tidak disimpan ke tabel User/SkinProfile asli, melainkan ke JSON.

const SEED = 42;
const PROFILE_COUNT = 150;
const RELEVANT_DELTA_E_THRESHOLD = 6;
const FALLBACK_NEAREST_COUNT = 3;

const UNDERTONES = ["warm", "cool", "neutral", "olive"] as const;
const SKIN_TYPES = ["oily", "dry", "combination", "normal", "sensitive"] as const;
const FINISHES = ["matte", "natural", "dewy"] as const;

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

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function clampDepth(depth: number): number {
  return Math.max(1, Math.min(10, depth));
}

// Ground truth memakai aturan tersembunyi yang SENGAJA berbeda dari skor recommender:
// 1) Jarak CIE76 antara warna kulit asli (LAB) dan warna shade <= 6.
// 2) Undertone shade sama dengan undertone asli ATAU shade undertone-nya neutral.
// Jika tidak ada shade yang memenuhi kedua syarat, ambil 3 shade terdekat menurut Delta E.
const catalog = buildCatalog(20261220);
const allShades = catalog.flatMap((brand) =>
  brand.products.flatMap((product) =>
    product.shades.map((shade) => ({
      code: shade.code,
      labL: shade.labL,
      labA: shade.labA,
      labB: shade.labB,
      undertone: shade.undertone.toLowerCase(),
      depth: shade.depth,
    })),
  ),
);

function findRelevantCodes(trueLab: { L: number; a: number; b: number }, trueUndertone: string): string[] {
  const withDistance = allShades.map((shade) => ({
    code: shade.code,
    distance: deltaE76(trueLab.L, trueLab.a, trueLab.b, shade.labL, shade.labA, shade.labB),
    undertone: shade.undertone,
  }));

  const matched = withDistance
    .filter(
      (shade) =>
        shade.distance <= RELEVANT_DELTA_E_THRESHOLD &&
        (shade.undertone === trueUndertone || shade.undertone === "neutral"),
    )
    .sort((a, b) => a.distance - b.distance || a.code.localeCompare(b.code))
    .map((shade) => shade.code);

  if (matched.length > 0) return matched;

  return withDistance
    .sort((a, b) => a.distance - b.distance || a.code.localeCompare(b.code))
    .slice(0, FALLBACK_NEAREST_COUNT)
    .map((shade) => shade.code);
}

const rand = mulberry32(SEED);
const profiles: TestProfile[] = [];

for (let index = 0; index < PROFILE_COUNT; index++) {
  // Sebar depth 1-10 dan undertone secara terstruktur agar cakupan seimbang.
  const trueDepth = (index % 10) + 1;
  const trueUndertone = UNDERTONES[Math.floor(index / 10) % UNDERTONES.length];

  const base = labFromDepth(trueDepth, trueUndertone);
  const trueLab = {
    L: round2(base.L + randRange(-2, 2, rand)),
    a: round2(base.a + randRange(-1, 1, rand)),
    b: round2(base.b + randRange(-1.5, 1.5, rand)),
  };

  // Kesalahan pengguna realistis: depth bergeser +/-1 (30%), undertone salah (20%).
  let inputDepth = trueDepth;
  if (rand() < 0.3) {
    const direction = rand() < 0.5 ? -1 : 1;
    inputDepth = clampDepth(trueDepth + direction);
  }

  let inputUndertone: string = trueUndertone;
  if (rand() < 0.2) {
    const others = UNDERTONES.filter((u) => u !== trueUndertone);
    inputUndertone = others[Math.floor(rand() * others.length)];
  }

  const budgetMax =
    Math.round((80000 + rand() * 520000) / 10000) * 10000;
  const skinType = SKIN_TYPES[Math.floor(rand() * SKIN_TYPES.length)];
  const finishRoll = Math.floor(rand() * 4);
  const finish = finishRoll === 3 ? undefined : FINISHES[finishRoll];

  const quizInput = {
    depth: inputDepth,
    undertone: inputUndertone as TestProfile["quizInput"]["undertone"],
    skinType,
    budgetMax,
    ...(finish ? { finish } : {}),
  };

  profiles.push({
    id: `profile-${String(index + 1).padStart(3, "0")}`,
    trueDepth,
    trueUndertone,
    trueLab,
    quizInput,
    relevantCodes: findRelevantCodes(trueLab, trueUndertone),
  });
}

const output: TestProfilesFile = {
  seed: SEED,
  count: profiles.length,
  profiles,
};

const outputDir = path.resolve(process.cwd(), "scripts", "output");
fs.mkdirSync(outputDir, { recursive: true });
const outputPath = path.join(outputDir, "test-profiles.json");
fs.writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");

console.log(`Berhasil membuat ${profiles.length} profil uji deterministik (seed ${SEED}).`);
console.log(`File disimpan di: ${outputPath}`);
