import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { logoutAction } from "@/app/actions/auth";
import Link from "next/link";

export default async function RiwayatPage() {
  const session = await auth();
  if (!session?.user) redirect("/masuk");

  // Ambil riwayat rekomendasi dengan detail
  const recommendations = await prisma.recommendation.findMany({
    where: { profileId: session.user.id },
    include: {
      shade: {
        include: { product: true },
      },
    },
    orderBy: { rank: "asc" },
  });

  // Ambil favorite status untuk semua shade
  const favoriteShadeIds = new Set(
    await prisma.favorite.findMany({
      where: { userId: session.user.id },
      select: { shadeId: true },
    }).then((favorites) => favorites.map((f) => f.shadeId))
  );

  // Ambil feedback status
  const feedbackRecords = new Map(
    await prisma.feedback.findMany({
      where: { userId: session.user.id },
      select: { recommendationId: true, isMatch: true, note: true },
    }).then((feedbacks) =>
      feedbacks.map((f) => [`rec_${f.recommendationId}`, { isMatch: f.isMatch, note: f.note }])
    )
  );

  // Fungsi untuk toggle favorite
  const toggleFavorite = async (shadeId: string) => {
    const response = await fetch("/api/favorite", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ shadeId }),
    });

    if (!response.ok) {
      console.error("Gagal toggle favorite");
      return;
    }

    window.location.reload();
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
        Area customer
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">
        Riwayat Rekomendasi
      </h1>
      <p className="text-sm text-neutral-600">
        Daftar rekomendasi sebelumnya dan feedback Anda.
      </p>

      {recommendations.length === 0
        ? (
          <p className="text-sm text-neutral-600">
            Belum ada riwayat rekomendasi. Lakukan kuis terlebih dahulu.
          </p>
        )
        : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {recommendations.map((rec) => {
          const feedback = feedbackRecords.get(`rec_${rec.id}`) ?? null;
          const isFavorite = favoriteShadeIds.has(rec.shade.id);

          return (
            <div
              key={rec.id}
              className="border rounded-lg p-4 text-center transition-transform hover:shadow-lg"
            >
              <div
                style={{
                  width: "100px",
                  height: "30px",
                  backgroundColor: rec.shade.hex,
                  border: "1px solid #ccc",
                  margin: "0 auto 8px auto",
                }}
              ></div>
              <h3 className="text-xs font-medium text-neutral-900 line-clamp-1">
                {rec.shade.name}
              </h3>
              <p className="text-xs text-neutral-500">
                {rec.shade.code}
              </p>
              <p className="text-lg font-bold text-neutral-900">
                {rec.score}
              </p>
              <p className="text-xs text-neutral-500">
                {rec.reason}
              </p>

              {/* Feedback status */}
              <div className="mt-3 text-sm">
                {feedback !== null ? (
                  <div>
                    <span className="font-medium">
                      {feedback.isMatch ? "Cocok" : "Tidak cocok"}
                    </span>
                    {feedback.note && (
                      <span className="ml-2 text-neutral-500">({feedback.note})</span>
                    )}
                  </div>
                )
                : (
                  <span className="text-neutral-500">Belum memberi feedback</span>
                )}
              </div>

              {/* Favorite button */}
              <div className="mt-3 flex justify-center">
                <button
                  onClick={() => toggleFavorite(rec.shade.id)}
                  className={`flex items-center gap-2 px-3 py-1 rounded-md text-sm ${
                    isFavorite ? "bg-neutral-200 text-neutral-800" : "text-neutral-700 hover:bg-neutral-100"}
                  }`}
                >
                  <svg
                    className={`w-4 h-4 ${isFavorite ? "text-red-500" : "text-neutral-400"}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.5 13c4.248 0 7.95-1.433 10.5-3.571 2.547 2.156 5.804 3.557 8.95 3.557 4.366 0 8.133-2.318 10.5-3.571-2.547-2.156-3.571-5.317-3.571-8.95 0-4.305 2.128-7.7 5.038-9.288-2.176 2.125-4.715 3.531-7.415 3.531-2.418 0-4.656-1.07-6.483-2.296 2.125 1.83 4.313 3.055 6.3 3.055s4.175-1.205 6.3-3.055c2.126-1.226 3.565-2.296 4.483-2.296 1.83 0 3.356 1.07 4.483 2.296 1.126 1.226 1.76 2.531 1.76 4.483s-.633 3.255-1.76 4.483c-1.125 1.226-2.563 2.296-3.483 2.296-2.418 0-4.775-1.595-6.15-3.055s-3.728-3.055-5.15-3.055-5.15 3.055-5.15 3.055zM8.379 6.55c.05-.676.119-1.351.22-2.016 2.178 1.485 5.184 2.8 7.592 2.8 2.695 0 5.118-.986 6.776-2.9 1.576 1.838 2.298 4.012 2.298 6.285 0 2.726-.615 5.163-1.923 6.655-1.453 1.575 2.627 3.524 3.432 5.392 1.07 2.138-1.713 4.282-4.308 4.282-2.237 0-4.497-1.58-6.09-3.055-1.794 1.475-3.748 2.475-5.756-2.475-3.294 0-5.767-2.13-7.214-5.155-.05.676-.119 1.351-.22 2.016-2.178-1.485-5.184-2.8-7.592-2.8-2.695 0-5.118.986-6.776 2.9-1.576-1.838-2.298-4.012-2.298-6.285 0-2.726.615-5.163 1.923-6.655 1.453-1.575-2.627-3.524-3.432-5.392-1.07-2.138 1.713-4.282 4.308-4.282 2.237 0 4.497 1.58 6.09 3.055 1.794-1.475 3.748-2.475 5.756-2.475 3.294 0 5.767 2.13 7.214 5.155z"/>
                  </svg>
                  {isFavorite ? "Dihapus dari Favorit" : "Simpan ke Favorit"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 text-sm text-neutral-500">
        <Link
          href="/(customer)/favorite"
          className="font-medium text-neutral-400 hover:text-neutral-900"
        >
          Lihat Favorit
        </Link>
        <span className="mx-2 text-neutral-300">•</span>
        <button
          onClick={logoutAction}
          className="font-medium text-neutral-400 hover:text-neutral-900"
        >
          Keluar
        </button>
      </div>
    </main>
  );
}