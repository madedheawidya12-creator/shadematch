import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  getDepthDistribution,
  getFeedbackRatio,
  getReturnTrend,
  getSummaryCounts,
  getTopMismatchedProducts,
  getTopRecommendedShades,
} from "@/lib/analytics";
import {
  DepthDistributionChart,
  FeedbackDonutChart,
  ReturnTrendChart,
  TopMismatchTable,
  TopShadesChart,
} from "@/components/admin/analytics-charts";
import {
  SummaryCards,
  type SummaryCardItem,
} from "@/components/admin/summary-cards";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const [
    summary,
    topShades,
    feedbackRatio,
    topMismatches,
    returnTrend,
    depthDistribution,
  ] = await Promise.all([
    getSummaryCounts(),
    getTopRecommendedShades(10),
    getFeedbackRatio(),
    getTopMismatchedProducts(5),
    getReturnTrend(12),
    getDepthDistribution(),
  ]);

  const summaryCards: SummaryCardItem[] = [
    { label: "Total Kuis", value: summary.totalProfiles, icon: "quiz" },
    {
      label: "Total Rekomendasi",
      value: summary.totalRecommendations,
      icon: "sparkle",
    },
    { label: "Total Feedback", value: summary.totalFeedback, icon: "heart" },
    { label: "Total Favorit", value: summary.totalFavorites, icon: "bookmark" },
  ];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
      <header className="max-w-2xl space-y-3">
        <Badge>Dashboard Admin</Badge>
        <h1 className="font-display text-3xl leading-tight tracking-tight sm:text-4xl">
          Analitik ShadeMatch
        </h1>
        <p className="text-sm leading-relaxed text-ink-soft sm:text-base">
          Ringkasan data kuis, rekomendasi, feedback, favorit, dan retur dari
          database.
        </p>
      </header>

      <SummaryCards items={summaryCards} />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="min-w-0 p-5 sm:p-6">
          <h2 className="font-display text-xl tracking-tight">
            Top 10 Shade Paling Sering Direkomendasikan
          </h2>
          <p className="mb-4 mt-1 text-xs text-ink-soft">
            Label brand dan kode shade.
          </p>
          <TopShadesChart data={topShades} />
        </Card>

        <Card className="min-w-0 p-5 sm:p-6">
          <h2 className="font-display text-xl tracking-tight">
            Rasio Feedback Cocok vs Tidak Cocok
          </h2>
          <p className="mb-4 mt-1 text-xs text-ink-soft">
            Berdasarkan seluruh feedback customer.
          </p>
          <FeedbackDonutChart data={feedbackRatio} />
        </Card>

        <Card className="min-w-0 p-5 sm:p-6">
          <h2 className="font-display text-xl tracking-tight">
            Tren Retur per Bulan
          </h2>
          <p className="mb-4 mt-1 text-xs text-ink-soft">
            12 bulan terakhir (data dummy ReturnRecord).
          </p>
          <ReturnTrendChart data={returnTrend} />
        </Card>

        <Card className="min-w-0 p-5 sm:p-6">
          <h2 className="font-display text-xl tracking-tight">
            Top 5 Produk dengan Feedback Tidak Cocok
          </h2>
          <p className="mb-4 mt-1 text-xs text-ink-soft">
            Produk yang paling sering dinilai tidak cocok.
          </p>
          <TopMismatchTable data={topMismatches} />
        </Card>

        <Card className="min-w-0 p-5 sm:p-6 lg:col-span-2">
          <h2 className="font-display text-xl tracking-tight">
            Distribusi Depth Profil Kuis Customer
          </h2>
          <p className="mb-4 mt-1 text-xs text-ink-soft">
            Jumlah SkinProfile per depth 1–10 untuk analisis bias cakupan shade.
          </p>
          <DepthDistributionChart data={depthDistribution} />
        </Card>
      </section>
    </main>
  );
}
