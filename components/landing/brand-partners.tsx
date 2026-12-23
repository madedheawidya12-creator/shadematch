"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Badge } from "@/components/ui/badge";

// Section "Brand Mitra": kartu brand dari data database (dikirim server
// component landing), dengan scroll-reveal stagger dan hover lift/tilt.
export type BrandCardData = {
  name: string;
  segment: string;
  priceRangeLabel: string;
  dominantFinish: string;
  shadeCount: number;
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

const header: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

type BrandPartnersProps = {
  brands: readonly BrandCardData[];
};

export function BrandPartners({ brands }: BrandPartnersProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <motion.div
        variants={header}
        initial={reduceMotion ? false : "hidden"}
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
        className="max-w-2xl"
      >
        <Badge>Brand Mitra</Badge>
        <h2 className="mt-4 font-display text-3xl tracking-tight sm:text-4xl lg:text-5xl">
          Lima brand fiktif, satu pengalaman personal
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">
          Setiap brand memiliki karakter harga dan finish berbeda, sehingga
          rekomendasi tetap relevan dengan budget dan preferensi Anda.
        </p>
      </motion.div>

      {brands.length === 0 ? (
        <p className="mt-8 text-sm text-ink-soft">
          Belum ada data katalog. Jalankan <code>npm run seed</code> terlebih
          dahulu.
        </p>
      ) : (
        <motion.ul
          variants={container}
          initial={reduceMotion ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {brands.map((brand, index) => (
            <motion.li
              key={brand.name}
              variants={item}
              whileHover={
                reduceMotion
                  ? undefined
                  : {
                      y: -8,
                      rotate: index % 2 === 0 ? -0.6 : 0.6,
                      transition: { duration: 0.3, ease: "easeOut" },
                    }
              }
              className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-ink/10 bg-white/80 p-6 shadow-card backdrop-blur-sm transition-shadow duration-300 hover:shadow-soft sm:p-7"
            >
              <div
                aria-hidden="true"
                className="absolute -right-12 -top-14 h-36 w-36 rounded-full bg-gradient-to-br from-peach/60 to-blush/30 blur-2xl transition-transform duration-500 group-hover:scale-125"
              />

              <div className="relative flex items-start justify-between gap-3">
                <span className="font-display text-sm italic text-accent-deep">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Badge>{brand.segment}</Badge>
              </div>

              <h3 className="relative mt-5 font-display text-2xl tracking-tight sm:text-[1.7rem]">
                {brand.name}
              </h3>

              <div
                aria-hidden="true"
                className="relative mt-4 h-1 w-14 rounded-full bg-gradient-to-r from-peach via-accent to-rose"
              />

              <dl className="relative mt-6 space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-3 border-b border-ink/10 pb-3">
                  <dt className="text-ink-soft">Jumlah shade</dt>
                  <dd className="font-medium text-ink">
                    {brand.shadeCount} shade
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-ink/10 pb-3">
                  <dt className="text-ink-soft">Finish dominan</dt>
                  <dd className="font-medium text-ink">
                    {brand.dominantFinish}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-ink-soft">Rentang harga</dt>
                  <dd className="font-medium text-ink">
                    {brand.priceRangeLabel}
                  </dd>
                </div>
              </dl>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </section>
  );
}
