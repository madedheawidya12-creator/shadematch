import { describe, expect, test } from "vitest";
import { quizCompletionSchema } from "../validators";

const baseQuiz = {
  depth: 5,
  undertone: "neutral",
  skinType: "combination",
  budgetMax: 300000,
  finish: "natural",
} as const;

describe("validators kuis - category", () => {
  test("menerima jenis produk foundation dan concealer", () => {
    expect(
      quizCompletionSchema.safeParse({ ...baseQuiz, category: "foundation" })
        .success,
    ).toBe(true);
    expect(
      quizCompletionSchema.safeParse({ ...baseQuiz, category: "concealer" })
        .success,
    ).toBe(true);
  });

  test("menolak category kosong atau di luar enum", () => {
    expect(quizCompletionSchema.safeParse(baseQuiz).success).toBe(false);
    expect(
      quizCompletionSchema.safeParse({ ...baseQuiz, category: "" }).success,
    ).toBe(false);
    expect(
      quizCompletionSchema.safeParse({ ...baseQuiz, category: "lipstick" })
        .success,
    ).toBe(false);
  });
});
