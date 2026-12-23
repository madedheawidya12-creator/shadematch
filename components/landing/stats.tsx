"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

// Statistik ringkas dengan count-up saat section terlihat.
// Jika pengguna memilih reduced motion, angka langsung tampil final.
export type LandingStats = {
  brandCount: number;
  shadeCount: number;
  depthCount: number;
};

function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function Stats({ stats }: { stats: LandingStats }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduceMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const controls = animate(0, 1, {
      duration: 0.6,
      ease: "easeOut",
      onUpdate: (value) => setProgress(value),
    });
    return () => controls.stop();
  }, [inView, reduceMotion]);

  // Reduced motion: angka langsung final tanpa animasi count-up.
  const displayedProgress = reduceMotion ? 1 : progress;

  const items: readonly { label: string; target: number }[] = [
    { label: "Brand mitra", target: stats.brandCount },
    { label: "Shade di katalog", target: stats.shadeCount },
    { label: "Depth tercakup", target: stats.depthCount },
  ];

  return (
    <section className="relative overflow-hidden bg-ink text-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(183,110,121,0.45),transparent_65%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-[-6rem] h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(247,201,182,0.35),transparent_65%)] blur-3xl"
      />

      <div
        ref={ref}
        className="relative mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-peach">
          Katalog dalam angka
        </p>
        <dl className="mt-8 grid grid-cols-3 gap-4 sm:gap-8">
          {items.map((item) => (
            <div key={item.label} className="min-w-0">
              <dd className="font-display text-4xl leading-none tracking-tight sm:text-6xl">
                {formatNumber(Math.round(item.target * displayedProgress))}
              </dd>
              <dt className="mt-3 text-[11px] leading-snug text-cream/70 sm:text-sm">
                {item.label}
              </dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
