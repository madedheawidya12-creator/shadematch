// Server-only: memanggil Gemini API untuk menulis ulang alasan rekomendasi.
// Tidak boleh diimpor dari client component; API key hanya dibaca di server.
// Modul ini hanya mengembalikan teks alasan dan sumbernya, tidak pernah skor/urutan.

import { z } from "zod";

export const GEMINI_MODEL = "gemini-3.8-flash";
export const GEMINI_TIMEOUT_MS = 5000;

export type ReasonSource = "ai" | "template";

export type ExplanationProfile = {
  category: string;
  depth: number;
  undertone: string;
  skinType: string;
  budgetMax: number;
  finish: string | null;
};

export type ExplanationShade = {
  rank: number;
  brand: string;
  productName: string;
  category: string;
  shadeCode: string;
  shadeName: string;
  hex: string;
  price: number;
  finish: string;
  skinTypes: string[];
  depth: number;
  undertone: string;
  score: number;
  templateReason: string;
};

export type ExplanationResult = {
  reasons: string[];
  sources: ReasonSource[];
};

type FetchLike = typeof fetch;

// Respons Gemini dibungkus candidates -> content -> parts -> text (JSON string).
const geminiEnvelopeSchema = z.object({
  candidates: z
    .array(
      z.object({
        content: z
          .object({
            parts: z.array(z.object({ text: z.string() })).min(1),
          })
          .optional(),
      }),
    )
    .min(1),
});

const explanationItemSchema = z.object({
  index: z.number().int().min(1),
  reason: z.string().trim().min(1).max(400),
});

const explanationPayloadSchema = z.object({
  explanations: z.array(z.unknown()).min(1),
});

// Guard sederhana untuk klaim yang tidak ada di data produk kita.
// Jika LLM mengarang atribut seperti ini, alasannya diganti alasan template.
const UNSUPPORTED_CLAIM_PATTERNS: readonly RegExp[] = [
  /\bvegan\b/i,
  /\bhalal\b/i,
  /\bspf\b/i,
  /\bnon[- ]comedogenic\b/i,
  /\boil[- ]free\b/i,
  /\bfragrance[- ]free\b/i,
  /\bhypoallergenic\b/i,
  /\bdermatologist\b/i,
  /\b24[- ]jam\b/i,
  /\btahan\s+lama\b/i,
  /\bBPOM\b/i,
];

export function hasUnsupportedClaim(reason: string): boolean {
  return UNSUPPORTED_CLAIM_PATTERNS.some((pattern) => pattern.test(reason));
}

export function fallbackExplanationResult(
  shades: readonly Pick<ExplanationShade, "templateReason">[],
): ExplanationResult {
  return {
    reasons: shades.map((shade) => shade.templateReason),
    sources: shades.map(() => "template" as const),
  };
}

// Prompt hanya memuat field profil kuis dan atribut 5 shade teratas.
// Tidak ada nama, email, userId, atau profileId yang ikut dikirim.
export function buildExplanationPrompt(
  profile: ExplanationProfile,
  shades: readonly ExplanationShade[],
): string {
  const safeProfile = {
    category: profile.category,
    depth: profile.depth,
    undertone: profile.undertone,
    skinType: profile.skinType,
    budgetMax: profile.budgetMax,
    finish: profile.finish,
  };

  const safeShades = shades.map((shade) => ({
    index: shade.rank,
    brand: shade.brand,
    productName: shade.productName,
    category: shade.category,
    shadeCode: shade.shadeCode,
    shadeName: shade.shadeName,
    hex: shade.hex,
    price: shade.price,
    finish: shade.finish,
    skinTypes: shade.skinTypes,
    depth: shade.depth,
    undertone: shade.undertone,
    score: shade.score,
    templateReason: shade.templateReason,
  }));

  return [
    "Kamu adalah asisten kosmetik untuk ShadeMatch.",
    "Tugasmu HANYA menulis ulang alasan kecocokan untuk 5 shade yang sudah diurutkan oleh sistem.",
    "Aturan wajib:",
    "1. Gunakan hanya data profil kuis dan atribut shade yang diberikan di bawah.",
    "2. Jangan mengarang atribut, kandungan, manfaat, sertifikasi, atau klaim produk yang tidak ada di data.",
    "3. Jangan mengubah skor, peringkat, urutan, atau merekomendasikan shade lain.",
    "4. Tulis alasan 1-2 kalimat dalam bahasa Indonesia yang natural untuk setiap shade.",
    "5. Jangan menyebut data pribadi apa pun.",
    "6. Balas HANYA JSON valid dengan format: {\"explanations\":[{\"index\":1,\"reason\":\"...\"}, ...]}",
    "   Field index harus sesuai dengan index shade yang diberikan (1 sampai 5).",
    "",
    "Data profil kuis:",
    JSON.stringify(safeProfile),
    "",
    "Lima shade teratas (sudah berurutan):",
    JSON.stringify(safeShades),
  ].join("\n");
}

// Ambil JSON dari teks respons; toleran terhadap code fence markdown.
export function extractJsonText(text: string): string | null {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  return trimmed.slice(start, end + 1);
}

// Parse respons Gemini menjadi alasan per index. Semua kegagalan → null.
export function parseGeminiExplanations(
  responseText: string,
  expectedCount: number,
): (string | null)[] {
  const fallback = Array.from({ length: expectedCount }, () => null as string | null);

  let envelopeJson: unknown;
  try {
    envelopeJson = JSON.parse(responseText);
  } catch {
    return fallback;
  }

  const envelope = geminiEnvelopeSchema.safeParse(envelopeJson);
  if (!envelope.success) return fallback;

  const modelText = envelope.data.candidates
    .flatMap((candidate) => candidate.content?.parts ?? [])
    .map((part) => part.text)
    .join("");

  const jsonText = extractJsonText(modelText);
  if (!jsonText) return fallback;

  let payloadJson: unknown;
  try {
    payloadJson = JSON.parse(jsonText);
  } catch {
    return fallback;
  }

  const payload = explanationPayloadSchema.safeParse(payloadJson);
  if (!payload.success) return fallback;

  for (const rawItem of payload.data.explanations) {
    const item = explanationItemSchema.safeParse(rawItem);
    if (!item.success) continue;
    const slot = item.data.index - 1;
    if (slot < 0 || slot >= expectedCount) continue;
    if (fallback[slot] !== null) continue; // duplikat: pakai yang pertama
    if (hasUnsupportedClaim(item.data.reason)) continue;
    fallback[slot] = item.data.reason;
  }

  return fallback;
}

export async function generateLlmReasons(
  profile: ExplanationProfile,
  shades: readonly ExplanationShade[],
  options?: {
    apiKey?: string;
    fetchImpl?: FetchLike;
    timeoutMs?: number;
  },
): Promise<ExplanationResult> {
  const fallback = fallbackExplanationResult(shades);
  if (shades.length === 0) return fallback;

  const apiKey = options?.apiKey ?? process.env.GEMINI_API_KEY;
  if (!apiKey) return fallback;

  const fetchImpl = options?.fetchImpl ?? fetch;
  const timeoutMs = options?.timeoutMs ?? GEMINI_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: buildExplanationPrompt(profile, shades) }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 1024,
            responseMimeType: "application/json",
          },
        }),
        signal: controller.signal,
      },
    );

    if (!response.ok) return fallback;
    const responseText = await response.text();
    const parsed = parseGeminiExplanations(responseText, shades.length);

    const reasons = fallback.reasons.map((templateReason, index) => {
      const aiReason = parsed[index];
      return aiReason ?? templateReason;
    });
    const sources: ReasonSource[] = parsed.map((aiReason) =>
      aiReason ? "ai" : "template",
    );

    return { reasons, sources };
  } catch {
    // Termasuk timeout/AbortError, error jaringan, dan kegagalan parsing fetch.
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}
