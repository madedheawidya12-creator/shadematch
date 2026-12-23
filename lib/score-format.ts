// Helper tunggal untuk skala skor tampilan 0-100 dengan satu desimal.
// Recommender mengembalikan skor 0-100 (mis. 92.6), sesuai PRD.
export function normalizeScore(score: number): number {
  if (!Number.isFinite(score)) return 0;
  const clamped = Math.max(0, Math.min(100, score));
  return Math.round(clamped * 10) / 10;
}

export function formatScore(score: number): string {
  return normalizeScore(score).toFixed(1);
}
