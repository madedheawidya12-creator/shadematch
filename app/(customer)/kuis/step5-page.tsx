// eslint-disable @typescript-eslint/ban-ts-comment
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { logoutAction } from "@/app/actions/auth";
import type { Shade } from "@/lib/generated/prisma/client";
import recommend from "../../../../lib/recommender";

// Tipe Shade lengkap dengan properti rekomendasi (price, skinTypes, finish)
// yang ditambah ke tipe Shade dari Prisma client.
type ShadeWithScore = Shade & {
  price: number;
  skinTypes: string[];
  finish: string;
} & {
  favorites: never[];
  returnRecords: never[];
};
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
  const sampleShades: ShadeWithScore[] = [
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
  ];

  // 3. Jalankan pipeline rekomendasi
  const input = {
    depth: dummyQuiz.depth,
    undertone: dummyQuiz.undertone,
    skinType: dummyQuiz.skinType,
    budgetMax: dummyQuiz.budgetMax,
    finish: dummyQuiz.finish,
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
        {recommendations.map((rec) => {
          // Tambahkan type annotation supaya TSC tidak kelit
          const r = rec as { shade: Shade; score: number; reason: string };
          return (
            <div
              key={r.shade.id}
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