import { z } from "zod";

export const undertoneLowerSchema = z.enum(["warm", "cool", "neutral", "olive"]);
export const skinTypeLowerSchema = z.enum([
  "oily",
  "dry",
  "combination",
  "normal",
  "sensitive",
]);
export const finishLowerSchema = z.enum(["matte", "natural", "dewy"]);

export const quizInputSchema = z.object({
  depth: z.number().int().min(1).max(10),
  undertone: undertoneLowerSchema,
  skinType: skinTypeLowerSchema,
  budgetMax: z.number().int().positive(),
  finish: finishLowerSchema.optional(),
});

export const testProfileSchema = z.object({
  id: z.string().min(1),
  trueDepth: z.number().int().min(1).max(10),
  trueUndertone: undertoneLowerSchema,
  trueLab: z.object({
    L: z.number(),
    a: z.number(),
    b: z.number(),
  }),
  quizInput: quizInputSchema,
  relevantCodes: z.array(z.string().min(1)).min(1),
});

export const testProfilesFileSchema = z.object({
  seed: z.number().int(),
  count: z.number().int().positive(),
  profiles: z.array(testProfileSchema).min(1),
});

export type TestProfile = z.infer<typeof testProfileSchema>;
export type TestProfilesFile = z.infer<typeof testProfilesFileSchema>;

export const exampleShadeSchema = z.object({
  code: z.string(),
  name: z.string(),
  brand: z.string(),
  product: z.string(),
  score: z.number(),
  reason: z.string(),
  price: z.number(),
  depth: z.number(),
  undertone: z.string(),
});

export const evaluationExampleSchema = z.object({
  profileId: z.string(),
  analysis: z.string(),
  input: quizInputSchema,
  trueDepth: z.number().int().min(1).max(10),
  trueUndertone: undertoneLowerSchema,
  trueLab: z.object({ L: z.number(), a: z.number(), b: z.number() }),
  relevantCodes: z.array(z.string()),
  top5: z.array(exampleShadeSchema),
});

export const evaluationExamplesSchema = z.object({
  correct: z.array(evaluationExampleSchema),
  wrong: z.array(evaluationExampleSchema),
});

export type EvaluationExample = z.infer<typeof evaluationExampleSchema>;
export type EvaluationExamples = z.infer<typeof evaluationExamplesSchema>;

export const metricsSchema = z.object({
  hitRate: z.number(),
  precision: z.number(),
  mrr: z.number(),
});

export const baselineJsonSchema = z.object({
  random: metricsSchema,
  depthOnly: metricsSchema,
});

export type BaselineJson = z.infer<typeof baselineJsonSchema>;
