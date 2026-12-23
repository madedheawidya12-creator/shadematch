// Section "Brand Mitra": kartu brand dari data database (dikirim dari
// server component landing), bukan hardcode.

export type BrandCardData = {
  name: string;
  segment: string;
  priceRangeLabel: string;
  dominantFinish: string;
  shadeCount: number;
};

type BrandPartnersProps = {
  brands: readonly BrandCardData[];
};

export function BrandPartners({ brands }: BrandPartnersProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="anim-fade-up max-w-xl">
        <p className="text-xs font-medium uppercase tracking-[0.25em] text-accent-deep">
          Brand Mitra
        </p>
        <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
          Katalog lima brand fiktif
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
          Setiap brand memiliki karakter harga dan finish berbeda, sehingga
          rekomendasi tetap relevan dengan budget dan preferensi Anda.
        </p>
      </div>

      {brands.length === 0 ? (
        <p className="mt-8 text-sm text-neutral-500">
          Belum ada data katalog. Jalankan <code>npm run seed</code> terlebih
          dahulu.
        </p>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand, index) => (
            <li
              key={brand.name}
              className="anim-fade-up group rounded-xl border border-neutral-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-lg"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-semibold tracking-tight">
                  {brand.name}
                </h3>
                <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-deep">
                  {brand.segment}
                </span>
              </div>
              <dl className="mt-4 space-y-2 text-sm text-neutral-600">
                <div className="flex items-baseline justify-between gap-2 border-b border-neutral-100 pb-2">
                  <dt className="text-neutral-500">Harga</dt>
                  <dd className="font-medium text-neutral-800">
                    {brand.priceRangeLabel}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 border-b border-neutral-100 pb-2">
                  <dt className="text-neutral-500">Finish dominan</dt>
                  <dd className="font-medium text-neutral-800">
                    {brand.dominantFinish}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-neutral-500">Jumlah shade</dt>
                  <dd className="font-medium text-neutral-800">
                    {brand.shadeCount} shade
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
