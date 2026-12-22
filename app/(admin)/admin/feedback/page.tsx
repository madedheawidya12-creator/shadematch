import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const PAGE_SIZE = 20;

export default async function AdminFeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const params = await searchParams;
  const requestedPage = Number(params.page);
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const total = await prisma.feedback.count();
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const feedbacks = await prisma.feedback.findMany({
    orderBy: { createdAt: "desc" },
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      recommendation: {
        include: {
          profile: { select: { depth: true, undertone: true } },
          shade: {
            include: {
              product: { include: { brand: { select: { name: true } } } },
            },
          },
        },
      },
    },
  });

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
            Admin
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Feedback Customer
          </h1>
          <p className="text-sm text-neutral-600">
            Daftar feedback terbaru dari customer ({total} data).
          </p>
        </div>
        <a
          href="/api/admin/feedback/export"
          className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700"
        >
          Ekspor CSV
        </a>
      </header>

      <section className="min-w-0 rounded-xl border border-neutral-200 p-4">
        {feedbacks.length === 0 ? (
          <p className="text-sm text-neutral-500">Belum ada data feedback.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-500">
                  <th className="py-2 pr-3 font-medium">Tanggal</th>
                  <th className="py-2 pr-3 font-medium">Shade</th>
                  <th className="py-2 pr-3 font-medium">Brand</th>
                  <th className="py-2 pr-3 font-medium">Cocok/Tidak</th>
                  <th className="py-2 font-medium">Catatan</th>
                </tr>
              </thead>
              <tbody>
                {feedbacks.map((feedback) => {
                  const shade = feedback.recommendation.shade;
                  const product = shade.product;
                  return (
                    <tr
                      key={feedback.id}
                      className="border-b border-neutral-100 align-top"
                    >
                      <td className="py-2 pr-3 text-neutral-600">
                        {feedback.createdAt.toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className="py-2 pr-3">
                        <p className="font-medium text-neutral-900">
                          {shade.code} — {shade.name}
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          {product.name} · Depth {feedback.recommendation.profile.depth} ·{" "}
                          {feedback.recommendation.profile.undertone}
                        </p>
                      </td>
                      <td className="py-2 pr-3 text-neutral-700">
                        {product.brand.name}
                      </td>
                      <td className="py-2 pr-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            feedback.isMatch
                              ? "bg-neutral-900 text-white"
                              : "border border-neutral-300 text-neutral-600"
                          }`}
                        >
                          {feedback.isMatch ? "Cocok" : "Tidak cocok"}
                        </span>
                      </td>
                      <td className="py-2 text-neutral-600">
                        {feedback.note ? feedback.note : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-3 text-xs text-neutral-600">
            <span>
              Halaman {currentPage} dari {totalPages}
            </span>
            <div className="flex items-center gap-2">
              {currentPage > 1 ? (
                <Link
                  href={`/admin/feedback?page=${currentPage - 1}`}
                  className="rounded-full border border-neutral-300 px-3 py-1 font-medium hover:border-neutral-900"
                >
                  Sebelumnya
                </Link>
              ) : null}
              {currentPage < totalPages ? (
                <Link
                  href={`/admin/feedback?page=${currentPage + 1}`}
                  className="rounded-full border border-neutral-300 px-3 py-1 font-medium hover:border-neutral-900"
                >
                  Berikutnya
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
