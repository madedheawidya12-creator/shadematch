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

  const summaryCards = [
    { label: "Total Kuis", value: summary.totalProfiles },
    { label: "Total Rekomendasi", value: summary.totalRecommendations },
    { label: "Total Feedback", value: summary.totalFeedback },
    { label: "Total Favorit", value: summary.totalFavorites },
  ];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          Dashboard Admin
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Analitik ShadeMatch
        </h1>
        <p className="text-sm text-neutral-600">
          Ringkasan data kuis, rekomendasi, feedback, favorit, dan retur dari
          database.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-neutral-200 p-4"
          >
            <p className="text-xs text-neutral-500">{card.label}</p>
            <p className="mt-1 text-2xl font-semibold text-neutral-900">
              {card.value.toLocaleString("id-ID")}
            </p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-neutral-200 p-4">
          <h2 className="text-sm font-semibold text-neutral-900">
            Top 10 Shade Paling Sering Direkomendasikan
          </h2>
          <p className="mb-3 text-xs text-neutral-500">
            Label brand dan kode shade.
          </p>
          <TopShadesChart data={topShades} />
        </div>

        <div className="min-w-0 rounded-xl border border-neutral-200 p-4">
          <h2 className="text-sm font-semibold text-neutral-900">
            Rasio Feedback Cocok vs Tidak Cocok
          </h2>
          <p className="mb-3 text-xs text-neutral-500">
            Berdasarkan seluruh feedback customer.
          </p>
          <FeedbackDonutChart data={feedbackRatio} />
        </div>

        <div className="min-w-0 rounded-xl border border-neutral-200 p-4">
          <h2 className="text-sm font-semibold text-neutral-900">
            Tren Retur per Bulan
          </h2>
          <p className="mb-3 text-xs text-neutral-500">
            12 bulan terakhir (data dummy ReturnRecord).
          </p>
          <ReturnTrendChart data={returnTrend} />
        </div>

        <div className="min-w-0 rounded-xl border border-neutral-200 p-4">
          <h2 className="text-sm font-semibold text-neutral-900">
            Top 5 Produk dengan Feedback Tidak Cocok
          </h2>
          <p className="mb-3 text-xs text-neutral-500">
            Produk yang paling sering dinilai tidak cocok.
          </p>
          <TopMismatchTable data={topMismatches} />
        </div>

        <div className="min-w-0 rounded-xl border border-neutral-200 p-4 lg:col-span-2">
          <h2 className="text-sm font-semibold text-neutral-900">
            Distribusi Depth Profil Kuis Customer
          </h2>
          <p className="mb-3 text-xs text-neutral-500">
            Jumlah SkinProfile per depth 1–10 untuk analisis bias cakupan shade.
          </p>
          <DepthDistributionChart data={depthDistribution} />
        </div>
      </section>
    </main>
  );
}
