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

  // Ambil katalog asli dari database.
  const dbShades = await prisma.shade.findMany({
    include: { product: true },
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
    savedRecommendations.push({ ...rec, recommendationId: saved.id });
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
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
        Hasil Rekomendasi
      </p>
      <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
        Top 5 Shade untuk Anda
      </h1>
      <p className="text-sm text-neutral-600">
        Berdasarkan jawaban kuis, berikut 5 shade teratas yang paling cocok.
      </p>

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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {savedRecommendations.map((rec) => {
          const shade = rec.shade;
          const isFavorite = favoriteShadeIds.has(shade.id);

          return (
            <div
              key={rec.recommendationId}
              className="flex flex-col rounded-lg border p-4 text-center transition hover:shadow-lg"
            >
              <div
                className="mx-auto mb-2 h-8 w-24 rounded-sm border border-neutral-300"
                style={{ backgroundColor: shade.hex }}
                aria-label={`Swatch ${shade.name}`}
              />
              <h2 className="line-clamp-1 text-sm font-medium text-neutral-900">
                {shade.name}
              </h2>
              <p className="text-xs text-neutral-500">{shade.code}</p>
              <p className="text-lg font-bold text-neutral-900">{rec.score}</p>
              <p className="text-xs text-neutral-500">{rec.reason}</p>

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
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-neutral-500">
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
