// Query agregasi dashboard admin. Semua angka berasal dari database.
import { prisma } from "@/lib/db";
import {
  buildDepthDistribution,
  buildTopMismatchedProducts,
  buildTopShades,
  calculateFeedbackRatio,
  fillMonthlyTrend,
  type FeedbackRatio,
  type MonthlyReturnPoint,
  type TopMismatchProduct,
  type TopShadeItem,
} from "@/lib/analytics-utils";

export type SummaryCounts = {
  totalProfiles: number;
  totalRecommendations: number;
  totalFeedback: number;
  totalFavorites: number;
};

export async function getSummaryCounts(): Promise<SummaryCounts> {
  const [totalProfiles, totalRecommendations, totalFeedback, totalFavorites] =
    await Promise.all([
      prisma.skinProfile.count(),
      prisma.recommendation.count(),
      prisma.feedback.count(),
      prisma.favorite.count(),
    ]);

  return {
    totalProfiles,
    totalRecommendations,
    totalFeedback,
    totalFavorites,
  };
}

export async function getTopRecommendedShades(
  limit = 10,
): Promise<TopShadeItem[]> {
  const grouped = await prisma.recommendation.groupBy({
    by: ["shadeId"],
    _count: { _all: true },
    orderBy: { _count: { shadeId: "desc" } },
    take: limit,
  });

  if (grouped.length === 0) return [];

  const shadeIds = grouped.map((row) => row.shadeId);
  const shades = await prisma.shade.findMany({
    where: { id: { in: shadeIds } },
    select: {
      id: true,
      code: true,
      name: true,
      product: { select: { brand: { select: { name: true } } } },
    },
  });

  return buildTopShades(
    grouped.map((row) => ({
      shadeId: row.shadeId,
      count: row._count._all,
    })),
    shades.map((shade) => ({
      id: shade.id,
      code: shade.code,
      name: shade.name,
      brandName: shade.product.brand.name,
    })),
    limit,
  );
}

export async function getFeedbackRatio(): Promise<FeedbackRatio> {
  const grouped = await prisma.feedback.groupBy({
    by: ["isMatch"],
    _count: { _all: true },
  });

  return calculateFeedbackRatio(
    grouped.map((row) => ({
      isMatch: row.isMatch,
      count: row._count._all,
    })),
  );
}

export async function getTopMismatchedProducts(
  limit = 5,
): Promise<TopMismatchProduct[]> {
  const grouped = await prisma.feedback.groupBy({
    by: ["recommendationId"],
    where: { isMatch: false },
    _count: { _all: true },
  });

  if (grouped.length === 0) return [];

  const recommendationIds = grouped.map((row) => row.recommendationId);
  const recommendations = await prisma.recommendation.findMany({
    where: { id: { in: recommendationIds } },
    select: {
      id: true,
      shade: {
        select: {
          productId: true,
          product: {
            select: {
              name: true,
              brand: { select: { name: true } },
            },
          },
        },
      },
    },
  });

  return buildTopMismatchedProducts(
    grouped.map((row) => ({
      recommendationId: row.recommendationId,
      count: row._count._all,
    })),
    recommendations.map((rec) => ({
      id: rec.id,
      productId: rec.shade.productId,
      productName: rec.shade.product.name,
      brandName: rec.shade.product.brand.name,
    })),
    limit,
  );
}

export async function getReturnTrend(
  months = 12,
): Promise<MonthlyReturnPoint[]> {
  const grouped = await prisma.returnRecord.groupBy({
    by: ["month"],
    _count: { _all: true },
  });

  return fillMonthlyTrend(
    grouped.map((row) => ({
      month: row.month,
      count: row._count._all,
    })),
    months,
  );
}

export async function getDepthDistribution(): Promise<
  { depth: number; count: number }[]
> {
  const grouped = await prisma.skinProfile.groupBy({
    by: ["depth"],
    _count: { _all: true },
  });

  return buildDepthDistribution(
    grouped.map((row) => ({
      depth: row.depth,
      count: row._count._all,
    })),
  );
}
