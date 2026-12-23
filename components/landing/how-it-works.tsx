// Section "Cara kerja" (3 langkah) + statistik ringkas dari database.

export type LandingStats = {
  brandCount: number;
  shadeCount: number;
  depthCount: number;
};

type HowItWorksProps = {
  stats: LandingStats;
};

const STEPS: readonly { title: string; description: string }[] = [
  {
    title: "Isi kuis kulit",
    description:
      "Pilih depth, undertone, jenis kulit, budget, dan finish favorit Anda dalam lima langkah singkat.",
  },
  {
    title: "Lihat rekomendasi",
    description:
      "Sistem menghitung kemiripan warna CIELAB dan menampilkan top-5 shade beserta skor serta alasan kecocokan.",
  },
  {
    title: "Beri feedback",
    description:
      "Tandai apakah shade cocok atau tidak, simpan favorit, dan bantu evaluasi kualitas model recommender.",
  },
];

function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function HowItWorks({ stats }: HowItWorksProps) {
  const statItems: readonly { label: string; value: string }[] = [
    { label: "Brand", value: formatNumber(stats.brandCount) },
    { label: "Shade", value: formatNumber(stats.shadeCount) },
    { label: "Depth tercakup", value: `${formatNumber(stats.depthCount)} level` },
  ];

  return (
    <section className="border-y border-neutral-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="anim-fade-up max-w-xl">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-accent-deep">
            Cara kerja
          </p>
          <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
            Tiga langkah menuju shade yang pas
          </h2>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="anim-fade-up rounded-xl border border-neutral-200 p-5 transition duration-300 hover:border-accent"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <span className="font-display text-2xl text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 text-base font-semibold tracking-tight">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        <dl className="anim-fade-up mt-10 grid grid-cols-3 gap-4 border-t border-neutral-200 pt-8">
          {statItems.map((stat) => (
            <div key={stat.label}>
              <dt className="text-xs font-medium uppercase tracking-[0.15em] text-neutral-500">
                {stat.label}
              </dt>
              <dd className="mt-1 font-display text-2xl tracking-tight sm:text-4xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
