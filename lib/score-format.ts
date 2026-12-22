// Helper tunggal untuk skala skor tampilan.
// recommender saat ini mengembalikan skor 0-1 (mis. 0.8), sedangkan PRD
// menampilkan skor 0-100 dengan satu desimal (mis. 80.0). Nilai yang sudah
// berada di rentang 0-100 (mis. data lama/baru) tidak dikali lagi.
export function normalizeScore(score: number): number {
  if (!Number.isFinite(score)) return 0;
  const scaled = score > 0 && score <= 1 ? score * 100 : score;
  const clamped = Math.max(0, Math.min(100, scaled));
  return Math.round(clamped * 10) / 10;
}

export function formatScore(score: number): string {
  return normalizeScore(score).toFixed(1);
}
