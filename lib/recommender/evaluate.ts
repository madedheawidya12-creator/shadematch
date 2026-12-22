// Metrik evaluasi offline recommender (PRD bagian 7: Evaluasi, FR-11).
// Fungsi murni tanpa akses database.

export type EvaluationMetrics = {
  hitRate: number;
  precision: number;
  mrr: number;
};

function relevantSet(relevant: Iterable<string>): Set<string> {
  return relevant instanceof Set ? relevant : new Set(relevant);
}

// Hit Rate@K: 1 jika minimal satu shade relevan muncul di top-K.
export function hitRateAtK(
  recommended: readonly string[],
  relevant: Iterable<string>,
  k = 5,
): number {
  const topK = recommended.slice(0, k);
  const targets = relevantSet(relevant);
  return topK.some((id) => targets.has(id)) ? 1 : 0;
}

// Precision@K: jumlah shade relevan di top-K dibagi K.
export function precisionAtK(
  recommended: readonly string[],
  relevant: Iterable<string>,
  k = 5,
): number {
  if (k <= 0) return 0;
  const topK = recommended.slice(0, k);
  const targets = relevantSet(relevant);
  const hits = topK.filter((id) => targets.has(id)).length;
  return hits / k;
}

// MRR: 1/rank shade relevan pertama di top-K, atau 0 jika tidak ada.
export function mrr(
  recommended: readonly string[],
  relevant: Iterable<string>,
  k = 5,
): number {
  const topK = recommended.slice(0, k);
  const targets = relevantSet(relevant);
  const index = topK.findIndex((id) => targets.has(id));
  return index === -1 ? 0 : 1 / (index + 1);
}

// Rata-rata metrik untuk kumpulan hasil per profil.
export function evaluateProfiles(
  results: readonly { recommended: readonly string[]; relevant: readonly string[] }[],
  k = 5,
): EvaluationMetrics {
  if (results.length === 0) {
    return { hitRate: 0, precision: 0, mrr: 0 };
  }

  let hitSum = 0;
  let precisionSum = 0;
  let mrrSum = 0;

  for (const result of results) {
    hitSum += hitRateAtK(result.recommended, result.relevant, k);
    precisionSum += precisionAtK(result.recommended, result.relevant, k);
    mrrSum += mrr(result.recommended, result.relevant, k);
  }

  return {
    hitRate: hitSum / results.length,
    precision: precisionSum / results.length,
    mrr: mrrSum / results.length,
  };
}
