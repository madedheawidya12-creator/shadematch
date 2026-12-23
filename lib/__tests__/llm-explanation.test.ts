import { describe, expect, test, vi } from "vitest";
import {
  buildExplanationPrompt,
  generateLlmReasons,
  hasUnsupportedClaim,
  parseGeminiExplanations,
  type ExplanationProfile,
  type ExplanationShade,
} from "../llm-explanation";

const profile: ExplanationProfile = {
  category: "foundation",
  depth: 2,
  undertone: "warm",
  skinType: "dry",
  budgetMax: 500000,
  finish: "natural",
};

function makeShades(): ExplanationShade[] {
  return Array.from({ length: 5 }, (_, index) => ({
    rank: index + 1,
    brand: index === 0 ? "Pura Basics" : "Nuda Skin",
    productName: index === 0 ? "Pura Daily Matte Foundation" : "Nuda Breathable Foundation",
    category: "foundation",
    shadeCode: index === 0 ? "PB-F1-01" : `NS-F2-0${index + 1}`,
    shadeName: index === 0 ? "Fair Warm" : "Light Neutral",
    hex: "#c9a88a",
    price: index === 0 ? 140000 : 220000,
    finish: index === 0 ? "matte" : "natural",
    skinTypes: index === 0 ? ["oily", "combination", "normal"] : ["normal", "sensitive"],
    depth: 2,
    undertone: "warm",
    score: 90 - index,
    templateReason: `Alasan template ${index + 1}`,
  }));
}

function geminiEnvelope(payload: unknown, status = 200): Response {
  return new Response(
    JSON.stringify({
      candidates: [
        {
          content: {
            parts: [{ text: JSON.stringify(payload) }],
          },
        },
      ],
    }),
    { status, headers: { "Content-Type": "application/json" } },
  );
}

describe("llm-explanation - prompt & guard", () => {
  test("prompt hanya memuat profil kuis dan atribut 5 shade tanpa data pribadi", () => {
    const shades = makeShades();
    const prompt = buildExplanationPrompt(profile, shades);

    expect(prompt).toContain('"category":"foundation"');
    expect(prompt).toContain('"depth":2');
    expect(prompt).toContain('"budgetMax":500000');
    expect(prompt).toContain('"shadeCode":"PB-F1-01"');
    expect(prompt).toContain('"price":140000');
    expect(prompt).toContain('"score":90');
    expect(prompt).not.toMatch(/\b(email|userId|profileId|password|name)\b/i);
    expect(prompt).toContain("Jangan mengarang atribut");
    expect(prompt).toContain("Jangan mengubah skor, peringkat, urutan");
  });

  test("guard menandai klaim produk yang tidak ada di data", () => {
    expect(hasUnsupportedClaim("Formula vegan dan tidak menyumbat pori")).toBe(true);
    expect(hasUnsupportedClaim("Memiliki SPF 50")).toBe(true);
    expect(hasUnsupportedClaim("Cocok untuk kulit kering")).toBe(false);
  });
});

describe("llm-explanation - parsing", () => {
  test("memetakan alasan berdasarkan index dan menolak klaim karangan per item", () => {
    const parsed = parseGeminiExplanations(
      JSON.stringify({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    explanations: [
                      { index: 1, reason: "Alasan AI satu." },
                      { index: 2, reason: "Produk ini vegan dan halal." },
                      { index: 3, reason: "Alasan AI tiga." },
                      { index: 4, reason: "Alasan AI empat.", score: 100, rank: 1 },
                      { index: 5, reason: "" },
                      { index: 99, reason: "Index di luar rentang." },
                    ],
                  }),
                },
              ],
            },
          },
        ],
      }),
      5,
    );

    expect(parsed).toEqual([
      "Alasan AI satu.",
      null,
      "Alasan AI tiga.",
      "Alasan AI empat.",
      null,
    ]);
  });

  test("JSON rusak atau bukan format yang diminta menghasilkan null semua", () => {
    expect(parseGeminiExplanations("bukan json", 5)).toEqual([
      null,
      null,
      null,
      null,
      null,
    ]);
    expect(parseGeminiExplanations(JSON.stringify({}), 5)).toEqual([
      null,
      null,
      null,
      null,
      null,
    ]);
  });
});

describe("llm-explanation - generateLlmReasons", () => {
  test("tanpa API key langsung memakai alasan template tanpa memanggil fetch", async () => {
    const shades = makeShades();
    let called = false;
    const fetchImpl = (async () => {
      called = true;
      return geminiEnvelope({ explanations: [] });
    }) as typeof fetch;

    const result = await generateLlmReasons(profile, shades, {
      apiKey: "",
      fetchImpl,
    });

    expect(called).toBe(false);
    expect(result.reasons).toEqual(shades.map((shade) => shade.templateReason));
    expect(result.sources).toEqual([
      "template",
      "template",
      "template",
      "template",
      "template",
    ]);
  });

  test("sukses: urutan dan data skor tetap, alasan dipetakan sesuai index", async () => {
    const shades = makeShades();
    const originalScores = shades.map((shade) => shade.score);
    const originalRanks = shades.map((shade) => shade.rank);
    let requestUrl = "";
    let requestInit: RequestInit | undefined;

    const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
      requestUrl = String(input);
      requestInit = init;
      return geminiEnvelope({
        explanations: [
          { index: 5, reason: "Alasan AI lima." },
          { index: 2, reason: "Alasan AI dua." },
          { index: 1, reason: "Alasan AI satu." },
          { index: 4, reason: "Alasan AI empat." },
          { index: 3, reason: "Alasan AI tiga." },
        ],
      });
    }) as typeof fetch;

    const result = await generateLlmReasons(profile, shades, {
      apiKey: "test-key",
      fetchImpl,
    });

    expect(result.reasons).toEqual([
      "Alasan AI satu.",
      "Alasan AI dua.",
      "Alasan AI tiga.",
      "Alasan AI empat.",
      "Alasan AI lima.",
    ]);
    expect(result.sources.every((source) => source === "ai")).toBe(true);
    expect(requestUrl).toContain("models/gemini-3.8-flash:generateContent");
    expect(requestUrl).not.toContain("test-key");
    const headers = requestInit?.headers as Record<string, string>;
    expect(headers["x-goog-api-key"]).toBe("test-key");
    const body = JSON.parse(String(requestInit?.body)) as {
      contents: { parts: { text: string }[] }[];
      generationConfig: {
        maxOutputTokens: number;
        thinkingConfig: { thinkingLevel: string };
      };
    };
    expect(body.contents[0].parts[0].text).toContain("PB-F1-01");
    expect(body.generationConfig.thinkingConfig.thinkingLevel).toBe("low");
    expect(body.generationConfig.maxOutputTokens).toBeGreaterThanOrEqual(4096);
    expect(shades.map((shade) => shade.score)).toEqual(originalScores);
    expect(shades.map((shade) => shade.rank)).toEqual(originalRanks);
  });

  test("HTTP error fallback semua ke template dan mencatat status tanpa key", async () => {
    const shades = makeShades();
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const fetchImpl = (async () =>
        new Response(
          JSON.stringify({
            error: { status: "UNAUTHENTICATED", message: "API key test-key ditolak" },
          }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        )) as typeof fetch;

      const result = await generateLlmReasons(profile, shades, {
        apiKey: "test-key",
        fetchImpl,
      });

      expect(result.reasons).toEqual(shades.map((shade) => shade.templateReason));
      expect(result.sources.every((source) => source === "template")).toBe(true);
      expect(errorSpy).toHaveBeenCalled();
      const logged = JSON.stringify(errorSpy.mock.calls);
      expect(logged).toContain("401");
      expect(logged).toContain("UNAUTHENTICATED");
      expect(logged).not.toContain("test-key");
    } finally {
      errorSpy.mockRestore();
    }
  });

  test("error jaringan fallback semua ke template", async () => {
    const shades = makeShades();
    const fetchImpl = (async () => {
      throw new Error("network down");
    }) as typeof fetch;

    const result = await generateLlmReasons(profile, shades, {
      apiKey: "test-key",
      fetchImpl,
    });

    expect(result.reasons).toEqual(shades.map((shade) => shade.templateReason));
    expect(result.sources.every((source) => source === "template")).toBe(true);
  });

  test("timeout fallback semua ke template", async () => {
    const shades = makeShades();
    const fetchImpl = ((_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        });
      })) as typeof fetch;

    const result = await generateLlmReasons(profile, shades, {
      apiKey: "test-key",
      fetchImpl,
      timeoutMs: 20,
    });

    expect(result.reasons).toEqual(shades.map((shade) => shade.templateReason));
    expect(result.sources.every((source) => source === "template")).toBe(true);
  });

  test("model utama 503 fallback ke gemini-3.5-flash-lite dan menerima array langsung", async () => {
    const shades = makeShades();
    const urls: string[] = [];
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const fetchImpl = (async (input: RequestInfo | URL) => {
        const url = String(input);
        urls.push(url);
        if (url.includes("gemini-3.8-flash")) {
          return new Response(
            JSON.stringify({
              error: { status: "UNAVAILABLE", message: "high demand" },
            }),
            { status: 503, headers: { "Content-Type": "application/json" } },
          );
        }
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify(
                        shades.map((shade, index) => ({
                          index: index + 1,
                          reason: `Alasan fallback ${index + 1}.`,
                        })),
                      ),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }) as typeof fetch;

      const result = await generateLlmReasons(profile, shades, {
        apiKey: "test-key",
        fetchImpl,
      });

      expect(urls[0]).toContain("gemini-3.8-flash");
      expect(urls[1]).toContain("gemini-3.5-flash-lite");
      expect(result.reasons).toEqual([
        "Alasan fallback 1.",
        "Alasan fallback 2.",
        "Alasan fallback 3.",
        "Alasan fallback 4.",
        "Alasan fallback 5.",
      ]);
      expect(result.sources.every((source) => source === "ai")).toBe(true);
      expect(JSON.stringify(errorSpy.mock.calls)).toContain("503");
      expect(JSON.stringify(warnSpy.mock.calls)).toContain("fallback");
    } finally {
      errorSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  test("respons sebagian valid: item valid berlabel AI, sisanya template", async () => {
    const shades = makeShades();
    const fetchImpl = (async () =>
      geminiEnvelope({
        explanations: [
          { index: 1, reason: "Alasan AI satu." },
          { index: 2, reason: "Formula vegan." },
          { index: 5, reason: "Alasan AI lima." },
        ],
      })) as typeof fetch;

    const result = await generateLlmReasons(profile, shades, {
      apiKey: "test-key",
      fetchImpl,
    });

    expect(result.reasons).toEqual([
      "Alasan AI satu.",
      "Alasan template 2",
      "Alasan template 3",
      "Alasan template 4",
      "Alasan AI lima.",
    ]);
    expect(result.sources).toEqual([
      "ai",
      "template",
      "template",
      "template",
      "ai",
    ]);
  });
});
