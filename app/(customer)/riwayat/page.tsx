import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatScore } from "@/lib/score-format";
import { LogoutButton } from "@/components/logout-button";
import { FavoriteButton } from "@/components/favorite-button";

export default async function RiwayatPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  // Ambil riwayat rekomendasi milik user (Recommendation -> SkinProfile.userId)
  const recommendations = await prisma.recommendation.findMany({
    where: { profile: { userId: session.user.id } },
    include: {
      shade: {
        include: { product: true },
      },
    },
    orderBy: [{ createdAt: "desc" }, { rank: "asc" }],
  });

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
        where: { userId: session.user.id },
        select: { recommendationId: true, isMatch: true, note: true },
      })
    ).map((feedback) => [
      feedback.recommendationId,
      { isMatch: feedback.isMatch, note: feedback.note },
    ]),
  );

  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-5xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
        Area Customer
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">
        Riwayat Rekomendasi
      </h1>
      <p className="text-sm text-neutral-600">
        Daftar rekomendasi sebelumnya dan feedback Anda.
      </p>

      {recommendations.length === 0 ? (
        <p className="text-sm text-neutral-600">
          Belum ada riwayat rekomendasi.{" "}
          <Link href="/kuis" className="font-medium text-neutral-900 underline">
            Mulai kuis
          </Link>{" "}
          terlebih dahulu.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {recommendations.map((rec) => {
          const feedback = feedbackRecords.get(rec.id) ?? null;
          const isFavorite = favoriteShadeIds.has(rec.shade.id);

          return (
            <div
              key={rec.id}
              className="flex flex-col rounded-lg border p-4 text-center transition hover:shadow-lg"
            >
              <div
                className="mx-auto mb-2 h-8 w-24 rounded-sm border border-neutral-300"
                style={{ backgroundColor: rec.shade.hex }}
                aria-label={`Swatch ${rec.shade.name}`}
              />
              <h2 className="line-clamp-1 text-xs font-medium text-neutral-900">
                {rec.shade.name}
              </h2>
              <p className="text-xs text-neutral-500">{rec.shade.code}</p>
              <p className="text-lg font-bold text-neutral-900">
                {formatScore(rec.score)}/100
              </p>
              <p className="text-xs text-neutral-500">{rec.reason}</p>

              <div className="mt-3 text-sm">
                {feedback !== null ? (
                  <div>
                    <span className="font-medium">
                      {feedback.isMatch ? "Cocok" : "Tidak cocok"}
                    </span>
                    {feedback.note ? (
                      <span className="ml-2 text-neutral-500">
                        ({feedback.note})
                      </span>
                    ) : null}
                  </div>
                ) : (
                  <span className="text-xs text-neutral-500">
                    Belum memberi feedback
                  </span>
                )}
              </div>

              <div className="mt-3 flex justify-center">
                <FavoriteButton
                  shadeId={rec.shade.id}
                  initialFavorite={isFavorite}
                />
              </div>

              <Link
                href={`/hasil/${rec.profileId}`}
                className="mt-3 text-center text-xs font-medium text-neutral-700 underline hover:text-neutral-900"
              >
                Lihat hasil
              </Link>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-neutral-500">
        <Link href="/dashboard" className="font-medium hover:text-neutral-900">
          Kembali ke Menu
        </Link>
        <span className="text-neutral-300">â€¢</span>
        <Link href="/favorite" className="font-medium hover:text-neutral-900">
          Lihat Favorit
        </Link>
        <span className="text-neutral-300">â€¢</span>
        <Link href="/kuis" className="font-medium hover:text-neutral-900">
          Mulai Kuis
        </Link>
        <span className="text-neutral-300">â€¢</span>
        <LogoutButton />
      </div>
    </main>
  );
}
