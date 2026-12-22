import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "../lib/db";
import { buildCatalog } from "../prisma/seed-data";
import recommend, { type ShadeWithScore } from "../lib/recommender/recommend";
import { evaluateProfiles } from "../lib/recommender/evaluate";
import {
  testProfilesFileSchema,
  type BaselineJson,
  type EvaluationExample,
  type TestProfile,
} from "../lib/evaluation-schema";

const K = 5;
const RANDOM_BASELINE_SEED = 20261220;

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

function shuffle<T>(items: T[], rand: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatMetrics(metrics: { hitRate: number; precision: number; mrr: number }): string {
  return `Hit Rate@5=${metrics.hitRate.toFixed(3)} Precision@5=${metrics.precision.toFixed(3)} MRR=${metrics.mrr.toFixed(3)}`;
}

// Katalog dummy deterministik yang sama dengan seed database.
const catalog = buildCatalog(20261220);
const shades: ShadeWithScore[] = [];
const shadeMeta = new Map<
  string,
  {
    code: string;
    name: string;
    brandName: string;
    productName: string;
    price: number;
  }
>();

for (const brand of catalog) {
  for (const product of brand.products) {
    for (const shade of product.shades) {
      shades.push({
        id: shade.code,
        productId: `${brand.name}::${product.name}`,
        code: shade.code,
        name: shade.name,
        hex: shade.hex,
        labL: shade.labL,
        labA: shade.labA,
        labB: shade.labB,
        undertone: shade.undertone,
        depth: shade.depth,
        createdAt: new Date(0),
        price: product.price,
        skinTypes: product.skinTypes.map((type) => type.toLowerCase()),
        finish: product.finish.toLowerCase(),
      });
      shadeMeta.set(shade.code, {
        code: shade.code,
        name: shade.name,
        brandName: brand.name,
        productName: product.name,
        price: product.price,
      });
    }
  }
}

function loadProfiles() {
  const profilesPath = path.resolve(
    process.cwd(),
    "scripts",
    "output",
    "test-profiles.json",
  );
  if (!fs.existsSync(profilesPath)) {
    console.error(
      "File profil uji belum ada. Jalankan dulu: npm run generate:profiles",
    );
    process.exit(1);
  }
  const raw: unknown = JSON.parse(fs.readFileSync(profilesPath, "utf8"));
  const parsed = testProfilesFileSchema.safeParse(raw);
  if (!parsed.success) {
    console.error("File profil uji tidak valid:", parsed.error.format());
    process.exit(1);
  }
  return parsed.data.profiles;
}

function toQuizInput(profile: TestProfile) {
  return {
    depth: profile.quizInput.depth,
    undertone: profile.quizInput.undertone,
    skinType: [profile.quizInput.skinType],
    budgetMax: profile.quizInput.budgetMax,
    finish: profile.quizInput.finish,
  };
}

function buildExample(
  profile: TestProfile,
  recs: ReturnType<typeof recommend>,
  correct: boolean,
): EvaluationExample {
  const input = profile.quizInput;
  const depthMismatch = input.depth !== profile.trueDepth;
  const undertoneMismatch = input.undertone !== profile.trueUndertone;
  const affordable = shades.filter(
    (shade) => (shade.price ?? 0) <= input.budgetMax,
  ).length;

  let analysis: string;
  if (correct) {
    analysis =
      "Shade relevan muncul di rank 1; input kuis selaras dengan warna kulit asli.";
  } else {
    const causes: string[] = [];
    if (depthMismatch) {
      causes.push(
        `depth input bergeser dari ${profile.trueDepth} ke ${input.depth}`,
      );
    }
    if (undertoneMismatch) {
      causes.push(
        `undertone input salah (asli ${profile.trueUndertone}, input ${input.undertone})`,
      );
    }
    if (affordable < 5) {
      causes.push(
        `budget IDR ${input.budgetMax.toLocaleString("id-ID")} terlalu rendah atau ketat sehingga hanya ${affordable} shade lolos filter`,
      );
    }
    if (causes.length === 0) {
      causes.push(
        "aturan ground truth (Delta E <= 6 dan undertone sama/netral) berbeda dari skor recommender sehingga shade relevan berada di luar top-5",
      );
    }
    analysis = `Kemungkinan penyebab: ${causes.join("; ")}.`;
  }

  return {
    profileId: profile.id,
    analysis,
    input: {
      depth: input.depth,
      undertone: input.undertone,
      skinType: input.skinType,
      budgetMax: input.budgetMax,
      ...(input.finish ? { finish: input.finish } : {}),
    },
    trueDepth: profile.trueDepth,
    trueUndertone: profile.trueUndertone,
    trueLab: profile.trueLab,
    relevantCodes: profile.relevantCodes,
    top5: recs.map((rec) => {
      const meta = shadeMeta.get(rec.shade.id);
      return {
        code: rec.shade.code,
        name: rec.shade.name,
        brand: meta?.brandName ?? "",
        product: meta?.productName ?? "",
        score: rec.score,
        reason: rec.reason,
        price: meta?.price ?? 0,
        depth: rec.shade.depth,
        undertone: rec.shade.undertone.toLowerCase(),
      };
    }),
  };
}

async function main() {
  const profiles = loadProfiles();

  const modelResults: { recommended: string[]; relevant: string[] }[] = [];
  const randomResults: { recommended: string[]; relevant: string[] }[] = [];
  const depthResults: { recommended: string[]; relevant: string[] }[] = [];

  const outcomes: {
    profile: TestProfile;
    recs: ReturnType<typeof recommend>;
  }[] = [];

  const random = mulberry32(RANDOM_BASELINE_SEED);
  const allShadeIds = shades.map((shade) => shade.id);

  for (const profile of profiles) {
    const input = toQuizInput(profile);
    const recs = recommend(input, shades);

    const recommendedCodes = recs.map((rec) => rec.shade.id);
    modelResults.push({
      recommended: recommendedCodes,
      relevant: profile.relevantCodes,
    });

    const randomTop5 = shuffle(allShadeIds, random).slice(0, K);
    randomResults.push({
      recommended: randomTop5,
      relevant: profile.relevantCodes,
    });

    const depthTop5 = shades
      .filter((shade) => shade.depth === input.depth)
      .sort(
        (a, b) =>
          (a.price ?? 0) - (b.price ?? 0) || a.id.localeCompare(b.id),
      )
      .slice(0, K)
      .map((shade) => shade.id);
    depthResults.push({
      recommended: depthTop5,
      relevant: profile.relevantCodes,
    });

    outcomes.push({ profile, recs });
  }

  const modelMetrics = evaluateProfiles(modelResults, K);
  const randomMetrics = evaluateProfiles(randomResults, K);
  const depthMetrics = evaluateProfiles(depthResults, K);

  const correctOutcomes = outcomes.filter(({ profile, recs }) => {
    if (recs.length === 0) return false;
    return profile.relevantCodes.includes(recs[0].shade.id);
  });
  const wrongOutcomes = outcomes.filter(({ profile, recs }) => {
    const relevant = new Set(profile.relevantCodes);
    return !recs.some((rec) => relevant.has(rec.shade.id));
  });

  const examples = {
    correct: correctOutcomes
      .slice(0, 3)
      .map(({ profile, recs }) => buildExample(profile, recs, true)),
    wrong: wrongOutcomes
      .slice(0, 3)
      .map(({ profile, recs }) => buildExample(profile, recs, false)),
  };

  const baselineJson: BaselineJson = {
    random: randomMetrics,
    depthOnly: depthMetrics,
  };

  const run = await prisma.evaluationRun.create({
    data: {
      jumlahProfil: profiles.length,
      hitRate: modelMetrics.hitRate,
      precision: modelMetrics.precision,
      mrr: modelMetrics.mrr,
      baselineJson,
      examplesJson: examples,
    },
  });

  console.log("=== Evaluasi Model ShadeMatch ===");
  console.log(`Jumlah profil uji : ${profiles.length}`);
  console.log(`Model recommender: ${formatMetrics(modelMetrics)}`);
  console.log(`Baseline acak    : ${formatMetrics(randomMetrics)}`);
  console.log(`Baseline depth   : ${formatMetrics(depthMetrics)}`);
  console.log(
    `Contoh tersimpan : ${examples.correct.length} benar, ${examples.wrong.length} salah`,
  );
  console.log(`EvaluationRun id : ${run.id}`);
  console.log(`Keterbatasan: evaluasi pada data sintetis bersifat optimistis.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Gagal menjalankan evaluasi:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
