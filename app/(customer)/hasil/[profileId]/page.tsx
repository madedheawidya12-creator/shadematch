import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatScore, normalizeScore } from "@/lib/score-format";
import { getBrandStyle } from "@/lib/brand-style";
import { generateLlmReasons } from "@/lib/llm-explanation";
import { LogoutButton } from "@/components/logout-button";
import { RecommendationCard } from "@/components/results/recommendation-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const UNDERTONE_LABELS: Record<string, string> = {
  warm: "Warm",
  cool: "Cool",
  neutral: "Neutral",
  olive: "Olive",
};

const SKIN_TYPE_LABELS: Record<string, string> = {
  oily: "Oily (berminyak)",
  dry: "Dry (kering)",
  combination: "Combination (kombinasi)",
  normal: "Normal (seimbang)",
  sensitive: "Sensitive (sensitif)",
};

const FINISH_LABELS: Record<string, string> = {
  MATTE: "Matte",
  NATURAL: "Natural",
  DEWY: "Dewy",
};

const CATEGORY_LABELS: Record<string, string> = {
  FOUNDATION: "Foundation",
  CONCEALER: "Concealer",
};

export default async function HasilDetailPage({
  params,
}: {
  params: Promise<{ profileId: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { profileId } = await params;

  const profile = await prisma.skinProfile.findUnique({
    where: { id: profileId },
    include: {
      recommendations: {
        orderBy: { rank: "asc" },
        include: {
          shade: {
            include: { product: { include: { brand: true } } },
          },
        },
      },
    },
  });

  // Kepemilikan dicek dari session.user.id, bukan dari URL.
  if (!profile || profile.userId !== session.user.id) {
    notFound();
  }

  const recommendationIds = profile.recommendations.map((rec) => rec.id);

  const favoriteShadeIds = new Set(
    (
      await prisma.favorite.findMany({
        where: { userId: session.user.id },
        select: { shadeId: true },
      })
    ).map((fav) => fav.shadeId),
  );

  const feedbackRecords = new Map(
    (
      await prisma.feedback.findMany({
        where: {
          userId: session.user.id,
          recommendationId: { in: recommendationIds },
        },
        select: { recommendationId: true, isMatch: true, note: true },
      })
    ).map((feedback) => [
      feedback.recommendationId,
      { isMatch: feedback.isMatch, note: feedback.note },
    ]),
  );

  const undertoneKey = profile.undertone.toLowerCase();
  const skinTypeKey = profile.skinType.toLowerCase();

  // FR-10: minta penjelasan natural dari LLM (server-side). Jika gagal/timeout,
  // fungsi mengembalikan alasan template; skor dan urutan tidak pernah diubah.
  const explanations = await generateLlmReasons(
    {
      category: profile.category.toLowerCase(),
      depth: profile.depth,
      undertone: undertoneKey,
      skinType: skinTypeKey,
      budgetMax: profile.budgetMax,
      finish: profile.finish ? profile.finish.toLowerCase() : null,
    },
    profile.recommendations.map((rec) => ({
      rank: rec.rank,
      brand: rec.shade.product.brand.name,
      productName: rec.shade.product.name,
      category: rec.shade.product.category.toLowerCase(),
      shadeCode: rec.shade.code,
      shadeName: rec.shade.name,
      hex: rec.shade.hex,
      price: rec.shade.product.price,
      finish: rec.shade.product.finish.toLowerCase(),
      skinTypes: rec.shade.product.skinTypes.map((type) => type.toLowerCase()),
      depth: rec.shade.depth,
      undertone: rec.shade.undertone.toLowerCase(),
      score: normalizeScore(rec.score),
      templateReason: rec.reason,
    })),
  );

  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl space-y-3">
        <Badge>Hasil Rekomendasi</Badge>
        <h1 className="font-display text-3xl leading-tight tracking-tight sm:text-4xl lg:text-5xl">
          Top 5 Shade untuk Anda
        </h1>
        <p className="text-sm leading-relaxed text-ink-soft sm:text-base">
          Berdasarkan jawaban kuis, berikut 5 shade teratas yang paling cocok.
        </p>
      </header>

      <Card className="p-5">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-deep">
          Ringkasan Profil
        </h2>
        <dl className="mt-4 grid grid-cols-2 gap-4 text-xs sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <dt className="text-ink-soft">Jenis produk</dt>
            <dd className="mt-1 font-medium text-ink">
              {CATEGORY_LABELS[profile.category] ?? profile.category}
            </dd>
          </div>
          <div>
            <dt className="text-ink-soft">Depth</dt>
            <dd className="mt-1 font-display text-2xl leading-none text-ink">
              {profile.depth}
            </dd>
          </div>
          <div>
            <dt className="text-ink-soft">Undertone</dt>
            <dd className="mt-1 font-medium text-ink">
              {UNDERTONE_LABELS[undertoneKey] ?? undertoneKey}
            </dd>
          </div>
          <div>
            <dt className="text-ink-soft">Jenis kulit</dt>
            <dd className="mt-1 font-medium text-ink">
              {SKIN_TYPE_LABELS[skinTypeKey] ?? skinTypeKey}
            </dd>
          </div>
          <div>
            <dt className="text-ink-soft">Budget</dt>
            <dd className="mt-1 font-medium text-ink">
              IDR {profile.budgetMax.toLocaleString("id-ID")}
            </dd>
          </div>
        </dl>
      </Card>

      {profile.recommendations.length === 0 ? (
        <p className="text-sm text-ink-soft">
          Maaf, tidak menemukan shade yang cocok dengan kriteria saat ini. Coba
          sesuaikan budget atau pilihan lainnya di{" "}
          <Link
            href="/kuis"
            className="font-medium text-accent-deep underline underline-offset-4"
          >
            kuis
          </Link>
          .
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {profile.recommendations.map((rec, index) => {
          const shade = rec.shade;
          const product = shade.product;
          const brand = product.brand;
          const isFavorite = favoriteShadeIds.has(shade.id);
          const feedback = feedbackRecords.get(rec.id) ?? null;
          const score = normalizeScore(rec.score);
          const explanation = {
            reason: explanations.reasons[index] ?? rec.reason,
            source: explanations.sources[index] ?? ("template" as const),
          };

          return (
            <RecommendationCard
              key={rec.id}
              index={index}
              rank={rec.rank}
              recommendationId={rec.id}
              shadeId={shade.id}
              shadeCode={shade.code}
              shadeName={shade.name}
              shadeHex={shade.hex}
              productName={product.name}
              brandName={brand.name}
              category={
                product.category === "CONCEALER" ? "concealer" : "foundation"
              }
              price={product.price}
              finishLabel={FINISH_LABELS[product.finish] ?? product.finish}
              brandStyle={getBrandStyle(brand.name).key}
              score={score}
              scoreLabel={formatScore(rec.score)}
              reason={explanation.reason}
              reasonSource={explanation.source}
              isFavorite={isFavorite}
              initialIsMatch={feedback?.isMatch ?? null}
              initialNote={feedback?.note ?? null}
            />
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-ink-soft">
        <Link
          href="/dashboard"
          className="font-medium transition hover:text-accent-deep"
        >
          Kembali ke Menu
        </Link>
        <span className="text-ink/20">•</span>
        <Link
          href="/riwayat"
          className="font-medium transition hover:text-accent-deep"
        >
          Riwayat Rekomendasi
        </Link>
        <span className="text-ink/20">•</span>
        <Link
          href="/favorite"
          className="font-medium transition hover:text-accent-deep"
        >
          Favorit
        </Link>
        <span className="text-ink/20">•</span>
        <LogoutButton />
      </div>
    </main>
  );
}
