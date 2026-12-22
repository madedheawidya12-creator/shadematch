import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { quizCompletionSchema } from "@/lib/validators";
import recommend from "@/lib/recommender/recommend";
import { LogoutButton } from "@/components/logout-button";
import { FavoriteButton } from "@/components/favorite-button";
import { FeedbackButtons } from "@/components/feedback-buttons";

type SearchParams = Record<string, string | string[] | undefined>;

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

function single(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function HasilPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/masuk");

  const params = await searchParams;
  const parsed = quizCompletionSchema.safeParse({
    depth: Number(single(params.depth)),
    undertone: single(params.undertone),
    skinType: single(params.skinType),
    budgetMax: Number(single(params.budgetMax)),
    finish: single(params.finish) || undefined,
  });

  if (!parsed.success) {
    redirect("/kuis");
  }

  const { depth, undertone, skinType, budgetMax, finish } = parsed.data;
  const finishValue = finish || undefined;

  // Ambil katalog asli dari database, termasuk brand untuk kartu hasil.
  const dbShades = await prisma.shade.findMany({
    include: { product: { include: { brand: true } } },
    orderBy: { code: "asc" },
  });

  const shadeWithScores = dbShades.map((shade) => ({
    ...shade,
    price: shade.product.price,
    skinTypes: shade.product.skinTypes.map((type) => type.toLowerCase()),
    finish: shade.product.finish.toLowerCase(),
  }));

  const recommendations = recommend(
    {
      depth,
      undertone,
      skinType: [skinType],
      budgetMax,
      finish: finishValue,
    },
    shadeWithScores,
  );

  // Simpan profil dan rekomendasi agar muncul di riwayat serta dapat diberi feedback.
  const profile = await prisma.skinProfile.create({
    data: {
      userId: session.user.id,
      depth,
      undertone: undertone.toUpperCase() as "WARM" | "COOL" | "NEUTRAL" | "OLIVE",
      skinType: skinType.toUpperCase() as
        | "OILY"
        | "DRY"
        | "COMBINATION"
        | "NORMAL"
        | "SENSITIVE",
      budgetMax,
      finish: finishValue
        ? (finishValue.toUpperCase() as "MATTE" | "NATURAL" | "DEWY")
        : null,
    },
  });

  const savedRecommendations = [];
  for (let i = 0; i < recommendations.length; i++) {
    const rec = recommendations[i];
    const saved = await prisma.recommendation.create({
      data: {
        profileId: profile.id,
        shadeId: rec.shade.id,
        rank: i + 1,
        score: rec.score,
        reason: rec.reason,
      },
    });
    const dbShade = dbShades.find((item) => item.id === rec.shade.id);
    if (dbShade) {
      savedRecommendations.push({
        recommendationId: saved.id,
        score: rec.score,
        reason: rec.reason,
        shade: dbShade,
      });
    }
  }

  const favoriteShadeIds = new Set(
    (
      await prisma.favorite.findMany({
        where: { userId: session.user.id },
        select: { shadeId: true },
      })
    ).map((fav) => fav.shadeId),
  );

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16">
      <header className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          Hasil Rekomendasi
        </p>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          Top 5 Shade untuk Anda
        </h1>
        <p className="text-sm text-neutral-600">
          Berdasarkan jawaban kuis, berikut 5 shade teratas yang paling cocok.
        </p>
      </header>

      {/* Ringkasan profil kuis */}
      <section className="rounded-xl border border-neutral-200 p-4">
        <h2 className="text-sm font-semibold text-neutral-900">
          Ringkasan Profil
        </h2>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          <div>
            <dt className="text-neutral-500">Depth</dt>
            <dd className="font-medium text-neutral-900">{depth}</dd>
          </div>
          <div>
            <dt className="text-neutral-500">Undertone</dt>
            <dd className="font-medium text-neutral-900">
              {UNDERTONE_LABELS[undertone] ?? undertone}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">Jenis kulit</dt>
            <dd className="font-medium text-neutral-900">
              {SKIN_TYPE_LABELS[skinType] ?? skinType}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">Budget</dt>
            <dd className="font-medium text-neutral-900">
              IDR {budgetMax.toLocaleString("id-ID")}
            </dd>
          </div>
        </dl>
      </section>

      {savedRecommendations.length === 0 ? (
        <p className="text-sm text-neutral-600">
          Maaf, tidak menemukan shade yang cocok dengan kriteria saat ini. Coba
          sesuaikan budget atau pilihan lainnya di{" "}
          <Link href="/kuis" className="font-medium text-neutral-900 underline">
            kuis
          </Link>
          .
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {savedRecommendations.map((rec) => {
          const shade = rec.shade;
          const product = shade.product;
          const brand = product.brand;
          const isFavorite = favoriteShadeIds.has(shade.id);
          const scoreWidth = Math.max(0, Math.min(100, rec.score));

          return (
            <article
              key={rec.recommendationId}
              className="flex flex-col rounded-xl border border-neutral-200 p-4 transition hover:shadow-lg"
            >
              <div
                className="h-28 w-full rounded-lg border border-neutral-200"
                style={{ backgroundColor: shade.hex }}
                aria-label={`Swatch ${shade.name} (${shade.code})`}
              />

              <div className="mt-3 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                  {brand.name}
                </p>
                <p className="text-xs text-neutral-600">{product.name}</p>
                <p className="text-sm font-semibold text-neutral-900">
                  {shade.code} — {shade.name}
                </p>
                <p className="text-sm font-bold text-neutral-900">
                  IDR {product.price.toLocaleString("id-ID")}
                </p>
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-500">Skor kecocokan</span>
                  <span className="font-semibold text-neutral-900">
                    {rec.score} / 100
                  </span>
                </div>
                <div
                  className="mt-1 h-2 w-full overflow-hidden rounded-full bg-neutral-200"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={rec.score}
                  aria-label={`Skor ${shade.name}`}
                >
                  <div
                    className="h-full rounded-full bg-neutral-900"
                    style={{ width: `${scoreWidth}%` }}
                  />
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                {rec.reason}
              </p>

              <div className="mt-3 flex justify-center">
                <FavoriteButton
                  shadeId={shade.id}
                  initialFavorite={isFavorite}
                />
              </div>

              <FeedbackButtons
                recommendationId={rec.recommendationId}
                initialIsMatch={null}
              />

              <Link
                href={`/shade/${shade.id}`}
                className="mt-4 text-center text-xs font-medium text-neutral-700 underline hover:text-neutral-900"
              >
                Lihat detail shade
              </Link>
            </article>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-neutral-500">
        <Link href="/dashboard" className="font-medium hover:text-neutral-900">
          Kembali ke Menu
        </Link>
        <span className="text-neutral-300">•</span>
        <Link href="/riwayat" className="font-medium hover:text-neutral-900">
          Riwayat Rekomendasi
        </Link>
        <span className="text-neutral-300">•</span>
        <Link href="/favorite" className="font-medium hover:text-neutral-900">
          Favorit
        </Link>
        <span className="text-neutral-300">•</span>
        <LogoutButton />
      </div>
    </main>
  );
}
