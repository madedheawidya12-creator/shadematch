"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Logo } from "@/components/brand/logo";
import { ProductBottle } from "@/components/product/product-bottle";
import { ButtonLink } from "@/components/ui/button";
import { GradientMesh } from "@/components/ui/gradient-mesh";

export type SwatchItem = {
  depth: number;
  code: string;
  name: string;
  hex: string;
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Tiga slot swatch melayang di sekitar botol; tiap slot berganti shade
// secara berkala sehingga seluruh depth 1-10 tampil bergiliran.
const CHIP_SLOTS = [
  {
    className: "left-0 top-2 sm:left-0 sm:top-6",
    offset: 0,
    duration: 5.4,
  },
  {
    className: "right-0 top-24 sm:right-0 sm:top-24",
    offset: 3,
    duration: 6.2,
  },
  {
    className: "bottom-0 left-2 sm:bottom-6 sm:left-6",
    offset: 6,
    duration: 5.8,
  },
] as const;

export function Hero({ swatches }: { swatches: readonly SwatchItem[] }) {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const count = swatches.length;

  useEffect(() => {
    if (reduceMotion || count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % count);
    }, 1900);
    return () => window.clearInterval(timer);
  }, [count, reduceMotion]);

  const activeSwatch = swatches[activeIndex % Math.max(count, 1)];
  if (!activeSwatch) return null;

  const enter = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: EASE, delay },
  });

  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-cream">
      <GradientMesh />

      {/* Navbar landing */}
      <header className="relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" aria-label="ShadeMatch — beranda">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/login"
            className="rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition duration-300 hover:text-accent-deep"
          >
            Masuk
          </Link>
          <ButtonLink
            href="/daftar"
            variant="secondary"
            className="px-5 py-2"
          >
            Daftar
          </ButtonLink>
        </nav>
      </header>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 pb-12 pt-4 sm:px-8 sm:pb-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <div className="max-w-2xl">
          <motion.p
            {...enter(0)}
            className="inline-flex max-w-xl rounded-full border border-accent/25 bg-white/70 px-4 py-2 text-[11px] font-medium leading-snug text-ink-soft shadow-card backdrop-blur-sm sm:text-xs"
          >
            Studi kasus: pengalaman belanja foundation online di retailer
            kecantikan seperti Sephora
          </motion.p>

          <motion.h1
            {...enter(0.08)}
            className="mt-6 font-display text-[2.75rem] leading-[1.04] tracking-tight text-ink sm:text-6xl lg:text-7xl"
          >
            Temukan shade yang{" "}
            <span className="italic text-gradient-rose">
              benar-benar
            </span>{" "}
            cocok.
          </motion.h1>

          <motion.p
            {...enter(0.16)}
            className="mt-6 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg"
          >
            Jawab lima pertanyaan singkat tentang kulit Anda, lalu lihat lima
            shade foundation dan concealer teratas beserta skor serta alasan
            kecocokannya. Seluruh data dummy untuk keperluan pembelajaran.
          </motion.p>

          <motion.div
            {...enter(0.24)}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <ButtonLink href="/daftar">
              Mulai kuis kulit
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 8h10M9 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </ButtonLink>
            <ButtonLink href="/login" variant="secondary">
              Masuk
            </ButtonLink>
          </motion.div>

          <motion.p
            {...enter(0.32)}
            className="mt-7 text-xs leading-relaxed text-ink-soft/80"
          >
            Rekomendasi berbasis kemiripan warna CIELAB · 5 brand fiktif ·
            depth 1–10
          </motion.p>
        </div>

        {/* Visual hero: botol foundation + swatch melayang bergantian */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
          className="relative mx-auto flex h-[380px] w-full max-w-[22rem] items-center justify-center sm:h-[460px] sm:max-w-md lg:h-[540px]"
        >
          <div
            aria-hidden="true"
            className="absolute h-64 w-64 rounded-full bg-gradient-to-br from-peach/70 via-blush/55 to-rose/45 blur-3xl sm:h-80 sm:w-80"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-10 h-8 w-40 rounded-full bg-ink/10 blur-xl sm:w-48"
          />

          <ProductBottle
            hex={activeSwatch.hex}
            category="foundation"
            brandStyle="default"
            className="relative z-10 h-[330px] w-auto sm:h-[400px] lg:h-[450px]"
          />

          {CHIP_SLOTS.map((slot) => {
            const chip = swatches[(activeIndex + slot.offset) % count];
            if (!chip) return null;
            return (
              <div
                key={slot.offset}
                className={`absolute z-20 ${slot.className}`}
              >
                <motion.div
                  animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
                  transition={{
                    duration: slot.duration,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: slot.offset * 0.12,
                  }}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={chip.depth}
                      initial={
                        reduceMotion
                          ? false
                          : { opacity: 0, y: 10, scale: 0.95 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        reduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -10, scale: 0.95 }
                      }
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="flex items-center gap-2.5 rounded-2xl border border-ink/10 bg-white/85 py-2 pl-2 pr-3.5 shadow-card backdrop-blur-md"
                    >
                      <span
                        className="h-9 w-9 shrink-0 rounded-full border border-ink/10"
                        style={{ backgroundColor: chip.hex }}
                        aria-hidden="true"
                      />
                      <span className="flex flex-col leading-tight">
                        <span className="whitespace-nowrap text-[11px] font-medium text-ink">
                          Depth {chip.depth} · {chip.name}
                        </span>
                        <span className="text-[10px] text-ink-soft">
                          {chip.code}
                        </span>
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
