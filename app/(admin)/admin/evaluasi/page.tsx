import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatScore } from "@/lib/score-format";
import {
  baselineJsonSchema,
  evaluationExamplesSchema,
  type EvaluationExample,
} from "@/lib/evaluation-schema";
import {
  EvaluationChart,
  type EvaluationChartRow,
} from "@/components/admin/evaluation-chart";

const SKIN_TYPE_LABELS: Record<string, string> = {
  oily: "Oily",
  dry: "Dry",
  combination: "Combination",
  normal: "Normal",
  sensitive: "Sensitive",
};

function ExampleCard({
  example,
  kind,
}: {
  example: EvaluationExample;
  kind: "correct" | "wrong";
}) {
  return (
    <article className="space-y-3 rounded-xl border border-neutral-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-neutral-900">
          {example.profileId}
        </p>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
            kind === "correct"
              ? "bg-neutral-900 text-white"
              : "border border-neutral-300 text-neutral-600"
          }`}
        >
          {kind === "correct" ? "Benar" : "Salah"}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-neutral-600">
        {example.analysis}
      </p>

      <dl className="grid grid-cols-1 gap-1.5 text-xs text-neutral-600 sm:grid-cols-2">
        <div>
          <dt className="inline text-neutral-500">Depth: </dt>
          <dd className="inline font-medium text-neutral-900">
            {example.input.depth} (asli {example.trueDepth})
          </dd>
        </div>
        <div>
          <dt className="inline text-neutral-500">Undertone: </dt>
          <dd className="inline font-medium text-neutral-900">
            {example.input.undertone} (asli {example.trueUndertone})
          </dd>
        </div>
        <div>
          <dt className="inline text-neutral-500">Jenis kulit: </dt>
          <dd className="inline font-medium text-neutral-900">
            {SKIN_TYPE_LABELS[example.input.skinType] ?? example.input.skinType}
          </dd>
        </div>
        <div>
          <dt className="inline text-neutral-500">Budget: </dt>
          <dd className="inline font-medium text-neutral-900">
            IDR {example.input.budgetMax.toLocaleString("id-ID")}
          </dd>
        </div>
        <div>
          <dt className="inline text-neutral-500">Finish: </dt>
          <dd className="inline font-medium text-neutral-900">
            {example.input.finish ?? "tidak dipilih"}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="inline text-neutral-500">Shade relevan: </dt>
          <dd className="inline font-medium text-neutral-900">
            {example.relevantCodes.join(", ")}
          </dd>
        </div>
      </dl>

      {example.top5.length === 0 ? (
        <p className="text-xs text-neutral-500">
          Top-5 kosong (semua shade terfilter oleh budget).
        </p>
      ) : (
        <ol className="space-y-1.5 text-xs">
          {example.top5.map((shade, index) => {
            const relevant = example.relevantCodes.includes(shade.code);
            return (
              <li
                key={`${shade.code}-${index}`}
                className={`rounded-md px-2 py-1.5 ${
                  relevant ? "bg-neutral-100" : "bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-medium text-neutral-900">
                    #{index + 1} {shade.code} — {shade.name}
                    {relevant ? " (relevan)" : ""}
                  </span>
                  <span className="font-semibold text-neutral-900">
                    {formatScore(shade.score)}/100
                  </span>
                </div>
                <p className="text-[11px] text-neutral-500">
                  {shade.brand} · {shade.product} · Depth {shade.depth} ·{" "}
                  {shade.undertone}
                </p>
                <p className="text-[11px] text-neutral-500">{shade.reason}</p>
              </li>
            );
          })}
        </ol>
      )}
    </article>
  );
}

export default async function AdminEvaluasiPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const run = await prisma.evaluationRun.findFirst({
    orderBy: { createdAt: "desc" },
  });

  const baselineParsed = run
    ? baselineJsonSchema.safeParse(run.baselineJson)
    : null;
  const examplesParsed = run
    ? evaluationExamplesSchema.safeParse(run.examplesJson)
    : null;

  const baseline = baselineParsed?.success ? baselineParsed.data : null;
  const examples = examplesParsed?.success
    ? examplesParsed.data
    : { correct: [], wrong: [] };

  const chartData: EvaluationChartRow[] = baseline
    ? [
        {
          metric: "Hit Rate@5",
          Model: run!.hitRate,
          Acak: baseline.random.hitRate,
          "Filter Depth": baseline.depthOnly.hitRate,
        },
        {
          metric: "Precision@5",
          Model: run!.precision,
          Acak: baseline.random.precision,
          "Filter Depth": baseline.depthOnly.precision,
        },
        {
          metric: "MRR",
          Model: run!.mrr,
          Acak: baseline.random.mrr,
          "Filter Depth": baseline.depthOnly.mrr,
        },
      ]
    : [];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          Evaluasi Model
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Evaluasi Offline Recommender
        </h1>
        <p className="text-sm text-neutral-600">
          Metrik dihitung pada profil uji dummy sintetis dan disimpan ke tabel
          EvaluationRun.
        </p>
      </header>

      <section className="rounded-xl border border-neutral-200 p-4 text-xs leading-relaxed text-neutral-600">
        <p className="font-medium text-neutral-900">Menjalankan evaluasi ulang</p>
        <p className="mt-1">
          Jalankan perintah berikut di terminal dari root proyek:
        </p>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-neutral-900 p-3 text-[11px] text-white">
          npm run generate:profiles{"\n"}npm run evaluate
        </pre>
      </section>

      {!run ? (
        <section className="rounded-xl border border-dashed border-neutral-300 p-6 text-center">
          <p className="text-sm font-medium text-neutral-900">
            Belum ada run evaluasi
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Jalankan `npm run evaluate` untuk membuat run pertama. Hasil akan
            tampil di halaman ini.
          </p>
        </section>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-neutral-200 p-4">
              <p className="text-xs text-neutral-500">Run terbaru</p>
              <p className="mt-1 text-sm font-medium text-neutral-900">
                {run.createdAt.toLocaleString("id-ID")}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 p-4">
              <p className="text-xs text-neutral-500">Jumlah profil uji</p>
              <p className="mt-1 text-2xl font-semibold text-neutral-900">
                {run.jumlahProfil}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 p-4">
              <p className="text-xs text-neutral-500">Run ID</p>
              <p className="mt-1 break-all text-xs text-neutral-700">
                {run.id}
              </p>
            </div>
          </section>

          <section className="min-w-0 space-y-4 rounded-xl border border-neutral-200 p-4">
            <h2 className="text-sm font-semibold text-neutral-900">
              Metrik Model vs Baseline (K=5)
            </h2>

            {!baseline ? (
              <p className="text-sm text-red-700">
                Data baseline pada run ini tidak dapat dibaca.
              </p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 text-neutral-500">
                        <th className="py-2 pr-2 font-medium">Metrik</th>
                        <th className="py-2 pr-2 text-right font-medium">Model</th>
                        <th className="py-2 pr-2 text-right font-medium">Acak</th>
                        <th className="py-2 text-right font-medium">
                          Filter Depth
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        {
                          label: "Hit Rate@5",
                          model: run.hitRate,
                          acak: baseline.random.hitRate,
                          depth: baseline.depthOnly.hitRate,
                        },
                        {
                          label: "Precision@5",
                          model: run.precision,
                          acak: baseline.random.precision,
                          depth: baseline.depthOnly.precision,
                        },
                        {
                          label: "MRR",
                          model: run.mrr,
                          acak: baseline.random.mrr,
                          depth: baseline.depthOnly.mrr,
                        },
                      ].map((row) => (
                        <tr key={row.label} className="border-b border-neutral-100">
                          <td className="py-2 pr-2 font-medium text-neutral-900">
                            {row.label}
                          </td>
                          <td className="py-2 pr-2 text-right font-semibold text-neutral-900">
                            {row.model.toFixed(3)}
                          </td>
                          <td className="py-2 pr-2 text-right text-neutral-600">
                            {row.acak.toFixed(3)}
                          </td>
                          <td className="py-2 text-right text-neutral-600">
                            {row.depth.toFixed(3)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <EvaluationChart data={chartData} />
              </>
            )}
          </section>

          {!examplesParsed?.success ? (
            <p className="text-sm text-red-700">
              Data contoh benar/salah pada run ini tidak dapat dibaca.
            </p>
          ) : (
            <>
              <section className="space-y-3">
                <h2 className="text-sm font-semibold text-neutral-900">
                  Contoh Benar ({examples.correct.length})
                </h2>
                {examples.correct.length === 0 ? (
                  <p className="text-sm text-neutral-500">
                    Tidak ada contoh benar pada run ini.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    {examples.correct.map((example) => (
                      <ExampleCard
                        key={`correct-${example.profileId}`}
                        example={example}
                        kind="correct"
                      />
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-3">
                <h2 className="text-sm font-semibold text-neutral-900">
                  Contoh Salah ({examples.wrong.length})
                </h2>
                {examples.wrong.length === 0 ? (
                  <p className="text-sm text-neutral-500">
                    Tidak ada contoh salah pada run ini.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    {examples.wrong.map((example) => (
                      <ExampleCard
                        key={`wrong-${example.profileId}`}
                        example={example}
                        kind="wrong"
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </>
      )}

      <section className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-xs leading-relaxed text-neutral-600">
        <p className="font-medium text-neutral-900">Catatan keterbatasan</p>
        <p className="mt-1">
          Evaluasi pada data sintetis bersifat optimistis. Ground truth dibuat
          dengan aturan heuristik tersembunyi (Delta E dan undertone), bukan
          penilaian shade asli oleh pengguna.
        </p>
      </section>
    </main>
  );
}
