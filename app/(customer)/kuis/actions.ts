"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { quizCompletionSchema } from "@/lib/validators";
import recommend from "@/lib/recommender/recommend";

export type QuizSubmitResult = { error: string };

export async function submitQuizAction(
  rawInput: unknown,
): Promise<QuizSubmitResult | void> {
  const session = await auth();
  if (!session?.user) {
    return { error: "Sesi Anda berakhir. Silakan masuk kembali." };
  }
  if (session.user.role !== "CUSTOMER") {
    return { error: "Akses ditolak. Hanya customer yang dapat mengisi kuis." };
  }

  const parsed = quizCompletionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Jawaban kuis tidak valid. Periksa kembali pilihan Anda.",
    };
  }

  const { category, depth, undertone, skinType, budgetMax, finish } = parsed.data;
  const finishValue = finish || undefined;

  const dbShades = await prisma.shade.findMany({
    include: { product: true },
    orderBy: { code: "asc" },
  });

  const shadeWithScores = dbShades.map((shade) => ({
    ...shade,
    price: shade.product.price,
    skinTypes: shade.product.skinTypes.map((type) => type.toLowerCase()),
    finish: shade.product.finish.toLowerCase(),
    category: shade.product.category.toLowerCase(),
  }));

  const recommendations = recommend(
    {
      category,
      depth,
      undertone,
      skinType: [skinType],
      budgetMax,
      finish: finishValue,
    },
    shadeWithScores,
  );

  const profile = await prisma.skinProfile.create({
    data: {
      userId: session.user.id,
      category: category.toUpperCase() as "FOUNDATION" | "CONCEALER",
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

  for (let i = 0; i < recommendations.length; i++) {
    const rec = recommendations[i];
    await prisma.recommendation.create({
      data: {
        profileId: profile.id,
        shadeId: rec.shade.id,
        rank: i + 1,
        score: rec.score,
        reason: rec.reason,
      },
    });
  }

  redirect(`/hasil/${profile.id}`);
}
