// eslint-disable @typescript-eslint/ban-ts-comment
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { feedbackSchema, favoriteSchema } from "@/lib/validators";
import { logoutAction } from "@/app/actions/auth";
import recommend, { type Recommendation } from "../../../lib/recommender/recommend";
import type { Shade } from "@/lib/generated/prisma/client";
import Link from "next/link";

export default async function Step5() {
  const session = await auth();
  if (!session?.user) redirect("/masuk");

  // Data quiz dari langkah sebelumnya (placeholder).
  const dummyQuiz = {
    depth: 5,
    undertone: "WARM",
    skinType: "NORMAL",
    budgetMax: 300000,
    finish: "NATURAL",
  };

  // 1. Buat SkinProfile di database
  try {
    await prisma.skinProfile.create({
      data: {
        userId: session.user.id,
        depth: dummyQuiz.depth,
        undertone: dummyQuiz.undertone as "WARM" | "COOL" | "NEUTRAL" | "OLIVE",
        skinType: dummyQuiz.skinType as "OILY" | "DRY" | "COMBINATION" | "NORMAL" | "SENSITIVE",
        budgetMax: dummyQuiz.budgetMax,
      },
    });
  } catch (error) {
    console.error("Gagal membuat SkinProfile:", error);
  }

  // 2. Sample shade data (hardcoded dari hasil seed).
  const sampleShades = [
    {
      id: "s1",
      productId: "p1",
      code: "AC-F1-01",
      name: "Medium Neutral",
      hex: "#c9c3af",
      labL: 70,
      labA: 9,
      labB: 14,
      undertone: "NEUTRAL",
      depth: 5,
      favorites: [],
      returnRecords: [],
      finish: "NATURAL",
      price: 280000,
    },
    {
      id: "s2",
      productId: "p1",
      code: "AC-F1-02",
      name: "Medium Warm",
      hex: "#d4a99b",
      labL: 70,
      labA: 11,
      labB: 18,
      undertone: "WARM",
      depth: 5,
      favorites: [],
      returnRecords: [],
      finish: "NATURAL",
      price: 280000,
    },
    {
      id: "s3",
      productId: "p1",
      code: "AC-F1-03",
      name: "Medium Cool",
      hex: "#b8c0cc",
      labL: 70,
      labA: 8,
      labB: 10,
      undertone: "COOL",
      depth: 5,
      skinTypes: ["NORMAL"],
      favorites: [],
      returnRecords: [],
      finish: "NATURAL",
      price: 280000,
    },
    {
      id: "s4",
      productId: "p1",
      code: "VS-F1-01",
      name: "Light Neutral",
      hex: "#e8e4dc",
      labL: 75,
      labA: 7,
      labB: 12,
      undertone: "NEUTRAL",
      depth: 3,
      skinTypes: ["NORMAL"],
      favorites: [],
      returnRecords: [],
      finish: "NATURAL",
      price: 250000,
    },
    {
      id: "s5",
      productId: "p1",
      code: "Pura Basics",
      name: "Deep Warm",
      hex: "#8b5a2b",
      labL: 40,
      labA: 10,
      labB: 15,
      undertone: "WARM",
      depth: 8,
      skinTypes: ["NORMAL"],
      favorites: [],
      returnRecords: [],
      finish: "MATTE",
      price: 150000,
    },
  ].map((s) => ({
    ...s,
    undertone: s.undertone as "WARM" | "COOL" | "NEUTRAL" | "OLIVE",
    createdAt: new Date(),
  }));

  // 3. Jalankan pipeline rekomendasi (QuizInput memakai lowercase & skinType array)
  const input = {
    depth: dummyQuiz.depth,
    undertone: dummyQuiz.undertone.toLowerCase(),
    skinType: [dummyQuiz.skinType.toLowerCase()],
    budgetMax: dummyQuiz.budgetMax,
    finish: dummyQuiz.finish.toLowerCase(),
  };

  const recommendations = recommend(input, sampleShades);

  // 4. Simpan rekomendasi ke tabel Recommendation
  if (recommendations.length > 0) {
    try {
      for (let i = 0; i < recommendations.length; i++) {
        const rec = recommendations[i];
        await prisma.recommendation.create({
          data: {
            profileId: session.user.id,
            shadeId: rec.shade.id,
            rank: i + 1,
            score: rec.score,
            reason: rec.reason,
          },
        });
      }
    } catch (error) {
      console.error("Gagal menyimpan rekomendasi:", error);
    }
  }

  // 5. Cek favorite status untuk setiap shade
  const favoriteShadeIds = new Set(
    await prisma.favorite.findMany({
      where: { userId: session.user.id },
      select: { shadeId: true },
    }).then((favorites) => favorites.map((f) => f.shadeId))
  );

  // 6. Feedback status untuk setiap recommendation
  const feedbackRecords = new Map(
    await prisma.feedback.findMany({
      where: { userId: session.user.id },
      select: { recommendationId: true, isMatch: true },
    }).then((feedbacks) =>
      feedbacks.map((f) => [`rec_${f.recommendationId}`, f.isMatch])
    )
  );

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
        Area customer
      </p>
      <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
        Hasil Rekomendasi
      </h1>
      <p className="text-sm text-neutral-600">
        Berdasarkan jawaban kuis kulit Anda, berikut 5 shade teratas yang paling
        cocok untuk Anda.
      </p>

      {recommendations.length === 0
        ? (
          <p className="text-sm text-neutral-600">
            Maaf, tidak menemukan shade yang cocok dengan kriteria saat ini. Coba
            sesuaikan budget atau pilihan lainnya.
          </p>
        )
        : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {recommendations.map((rec: Recommendation) => {
          // Tambahkan type annotation supaya TSC tidak kelit
          const r = rec as { shade: Shade; score: number; reason: string };
          const shadeId = r.shade.id;
          const isFavorite = favoriteShadeIds.has(shadeId);
          const feedbackStatus = feedbackRecords.get(`rec_${shadeId}`) ?? null;

          return (
            <div
              key={shadeId}
              className="border rounded-lg p-4 text-center transition-transform hover:shadow-lg"
            >
              <div
                style={{
                  width: "100px",
                  height: "30px",
                  backgroundColor: r.shade.hex,
                  border: "1px solid #ccc",
                  margin: "0 auto 8px auto",
                }}
              ></div>
              <h3 className="text-xs font-medium text-neutral-900 line-clamp-1">
                {r.shade.name}
              </h3>
              <p className="text-xs text-neutral-500">
                {r.shade.code}
              </p>
              <p className="text-lg font-bold text-neutral-900">
                {r.score}
              </p>
              <p className="text-xs text-neutral-500">
                {r.reason}
              </p>

              {/* Favorite button */}
              <div className="mt-3 flex justify-center">
                <button
                  onClick={() => toggleFavorite(shadeId)}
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

              {/* Feedback buttons */}
              <div className="mt-3 flex justify-center gap-2">
                {feedbackStatus !== null ? (
                  <div className="text-xs">
                    <span className="font-medium">
                      {feedbackStatus ? "Cocok" : "Tidak cocok"}
                    </span>
                  </div>
                )
                : (
                  <>
                    <button
                      onClick={() => submitFeedback(shadeId, true, shadeId)}
                      className={`px-2 py-1 rounded-sm text-xs ${
                        feedbackStatus !== false ? "bg-neutral-200 text-neutral-800" : "text-neutral-700 hover:bg-neutral-100"}
                      }`}
                    >
                      Cocok
                    </button>
                    <button
                      onClick={() => submitFeedback(shadeId, false, shadeId)}
                      className={`px-2 py-1 rounded-sm text-xs ${
                        feedbackStatus !== true ? "bg-neutral-200 text-neutral-800" : "text-neutral-700 hover:bg-neutral-100"}
                      }`}
                    >
                      Tidak cocok
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 text-sm text-neutral-500">
        <Link
          href="/(customer)/riwayat"
          className="font-medium text-neutral-400 hover:text-neutral-900"
        >
          Lihat Riwayat Rekomendasi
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

// Fungsi untuk men toggle favorite
async function toggleFavorite(shadeId: string) {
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
}

// Fungsi untuk mengirim feedback
async function submitFeedback(shadeId: string, isMatch: boolean, recommendationId: string) {
  const response = await fetch("/api/feedback", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ recommendationId, isMatch }),
  });

  if (!response.ok) {
    console.error("Gagal submit feedback");
    return;
  }

  window.location.reload();
}