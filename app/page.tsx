import { prisma } from "@/lib/db";
import { labFromDepth, labToHex } from "@/lib/recommender/color";
import { DEPTH_OPTIONS } from "@/lib/quiz-options";
import { Hero, type SwatchItem } from "@/components/landing/hero";
import { BrandMarquee } from "@/components/landing/brand-marquee";
import {
  BrandPartners,
  type BrandCardData,
} from "@/components/landing/brand-partners";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Stats, type LandingStats } from "@/components/landing/stats";
import { SiteFooter } from "@/components/landing/site-footer";

// Landing page membaca data katalog segar dari database setiap request.
export const dynamic = "force-dynamic";

const FINISH_LABEL: Record<string, string> = {
  MATTE: "Matte",
  NATURAL: "Natural",
  DEWY: "Dewy",
};

// Segmen harga berdasarkan rata-rata harga produk brand.
function priceSegment(average: number): string {
  if (average >= 400_000) return "Premium";
  if (average >= 200_000) return "Menengah";
  return "Terjangkau";
}

// Format ringkas: Rp90rb / Rp1,2jt (angka dummy selalu kelipatan ribuan).
function formatRupiah(value: number): string {
  if (value >= 1_000_000) {
    return `Rp${(value / 1_000_000).toLocaleString("id-ID")}jt`;
  }
  return `Rp${Math.round(value / 1_000).toLocaleString("id-ID")}rb`;
}

// Finish yang paling banyak dipakai produk brand; seri dipecah alfabetis
// agar hasilnya deterministik.
function dominantFinish(products: readonly { finish: string }[]): string {
  const counts = new Map<string, number>();
  for (const product of products) {
    counts.set(product.finish, (counts.get(product.finish) ?? 0) + 1);
  }
  const top = [...counts.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  )[0];
  return top ? (FINISH_LABEL[top[0]] ?? top[0]) : "Natural";
}

// Satu shade representatif per depth untuk deretan swatch hero.
// Jika database belum terisi, isi kekurangan dengan warna hasil rumus LAB.
async function getHeroSwatches(): Promise<SwatchItem[]> {
  const rows = await prisma.shade.findMany({
    distinct: ["depth"],
    orderBy: [{ depth: "asc" }, { code: "asc" }],
    select: { depth: true, code: true, name: true, hex: true },
  });
  const byDepth = new Map(rows.map((row) => [row.depth, row]));

  return DEPTH_OPTIONS.map((option) => {
    const row = byDepth.get(option.depth);
    if (row) {
      return {
        depth: row.depth,
        code: row.code,
        name: row.name,
        hex: row.hex,
      };
    }
    const { L, a, b } = labFromDepth(option.depth, "neutral");
    return {
      depth: option.depth,
      code: `D${option.depth}`,
      name: option.name,
      hex: labToHex(L, a, b),
    };
  });
}

async function getBrandCards(): Promise<BrandCardData[]> {
  const brandRows = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: {
      products: {
        select: {
          price: true,
          finish: true,
          _count: { select: { shades: true } },
        },
      },
    },
  });

  return brandRows
    .filter((brand) => brand.products.length > 0)
    .map((brand) => {
      const prices = brand.products.map((product) => product.price);
      const min = Math.min(...prices);
      const max = Math.max(...prices);
      const average = prices.reduce((sum, price) => sum + price, 0) / prices.length;
      const shadeCount = brand.products.reduce(
        (sum, product) => sum + product._count.shades,
        0,
      );

      return {
        name: brand.name,
        segment: priceSegment(average),
        priceRangeLabel:
          min === max
            ? formatRupiah(min)
            : `${formatRupiah(min)} – ${formatRupiah(max)}`,
        dominantFinish: dominantFinish(brand.products),
        shadeCount,
      };
    });
}

async function getStats(): Promise<LandingStats> {
  const [brandCount, shadeCount, depthGroups] = await Promise.all([
    prisma.brand.count(),
    prisma.shade.count(),
    prisma.shade.groupBy({ by: ["depth"] }),
  ]);

  return {
    brandCount,
    shadeCount,
    depthCount: depthGroups.length,
  };
}

export default async function HomePage() {
  const [swatches, brands, stats] = await Promise.all([
    getHeroSwatches(),
    getBrandCards(),
    getStats(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <Hero swatches={swatches} />
      <BrandMarquee brands={brands.map((brand) => brand.name)} />
      <main className="flex-1">
        <BrandPartners brands={brands} />
        <HowItWorks />
        <Stats stats={stats} />
      </main>
      <SiteFooter />
    </div>
  );
}
