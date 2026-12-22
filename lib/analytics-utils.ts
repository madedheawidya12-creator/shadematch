// Fungsi pengolahan data murni untuk dashboard admin.
// Tidak mengakses database agar mudah di-unit-test.

export type ShadeLookup = {
  id: string;
  code: string;
  name: string;
  brandName: string;
};

export type TopShadeItem = {
  shadeId: string;
  brandName: string;
  code: string;
  name: string;
  label: string;
  count: number;
};

export function buildTopShades(
  rows: readonly { shadeId: string; count: number }[],
  shades: readonly ShadeLookup[],
  limit = 10,
): TopShadeItem[] {
  const shadeMap = new Map(shades.map((shade) => [shade.id, shade]));

  return rows
    .map((row) => {
      const shade = shadeMap.get(row.shadeId);
      if (!shade) return null;
      return {
        shadeId: row.shadeId,
        brandName: shade.brandName,
        code: shade.code,
        name: shade.name,
        label: `${shade.brandName} ${shade.code}`,
        count: row.count,
      };
    })
    .filter((item): item is TopShadeItem => item !== null)
    .sort(
      (a, b) =>
        b.count - a.count || a.label.localeCompare(b.label, "id-ID"),
    )
    .slice(0, limit);
}

export type FeedbackRatio = {
  match: number;
  mismatch: number;
  total: number;
  matchPercent: number;
  mismatchPercent: number;
};

export function calculateFeedbackRatio(
  rows: readonly { isMatch: boolean; count: number }[],
): FeedbackRatio {
  let match = 0;
  let mismatch = 0;

  for (const row of rows) {
    if (row.isMatch) match += row.count;
    else mismatch += row.count;
  }

  const total = match + mismatch;
  const percent = (value: number) =>
    total === 0 ? 0 : Math.round((value / total) * 1000) / 10;

  return {
    match,
    mismatch,
    total,
    matchPercent: percent(match),
    mismatchPercent: percent(mismatch),
  };
}

export type RecommendationProductLookup = {
  id: string;
  productId: string;
  productName: string;
  brandName: string;
};

export type TopMismatchProduct = {
  productId: string;
  productName: string;
  brandName: string;
  label: string;
  count: number;
};

export function buildTopMismatchedProducts(
  rows: readonly { recommendationId: string; count: number }[],
  recommendations: readonly RecommendationProductLookup[],
  limit = 5,
): TopMismatchProduct[] {
  const recMap = new Map(
    recommendations.map((rec) => [rec.id, rec]),
  );
  const totals = new Map<
    string,
    { productName: string; brandName: string; count: number }
  >();

  for (const row of rows) {
    const rec = recMap.get(row.recommendationId);
    if (!rec) continue;
    const existing = totals.get(rec.productId);
    if (existing) {
      existing.count += row.count;
    } else {
      totals.set(rec.productId, {
        productName: rec.productName,
        brandName: rec.brandName,
        count: row.count,
      });
    }
  }

  return Array.from(totals.entries())
    .map(([productId, value]) => ({
      productId,
      productName: value.productName,
      brandName: value.brandName,
      label: `${value.brandName} — ${value.productName}`,
      count: value.count,
    }))
    .sort(
      (a, b) =>
        b.count - a.count || a.label.localeCompare(b.label, "id-ID"),
    )
    .slice(0, limit);
}

export type MonthlyReturnPoint = {
  month: string; // format YYYY-MM
  count: number;
};

export function fillMonthlyTrend(
  rows: readonly { month: Date; count: number }[],
  months = 12,
  now: Date = new Date(),
): MonthlyReturnPoint[] {
  const monthKey = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

  const totals = new Map<string, number>();
  for (const row of rows) {
    const key = monthKey(row.month);
    totals.set(key, (totals.get(key) ?? 0) + row.count);
  }

  const base = new Date(now.getFullYear(), now.getMonth(), 1);
  const result: MonthlyReturnPoint[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(base.getFullYear(), base.getMonth() - i, 1);
    const key = monthKey(date);
    result.push({ month: key, count: totals.get(key) ?? 0 });
  }

  return result;
}

export function buildDepthDistribution(
  rows: readonly { depth: number; count: number }[],
): { depth: number; count: number }[] {
  const totals = new Map<number, number>();
  for (const row of rows) {
    if (row.depth >= 1 && row.depth <= 10) {
      totals.set(row.depth, (totals.get(row.depth) ?? 0) + row.count);
    }
  }

  return Array.from({ length: 10 }, (_, index) => {
    const depth = index + 1;
    return { depth, count: totals.get(depth) ?? 0 };
  });
}
