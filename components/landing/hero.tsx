"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Logo } from "@/components/brand/logo";
import { FoundationSmears } from "@/components/landing/foundation-smears";
import { ButtonLink } from "@/components/ui/button";

export type SwatchItem = {
  depth: number;
  code: string;
  name: string;
  hex: string;
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Hero hangat bernuansa kosmetik: latar beige/peach + grain lembut,
// headline serif dua baris, dan olesan foundation organik dari warna depth
// 1-10 sebagai visual utama.
export function Hero({ swatches }: { swatches: readonly SwatchItem[] }) {
  const reduceMotion = useReducedMotion();
  const smearCount = Math.min(10, Math.max(5, swatches.length || 10));

  const enter = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: EASE, delay },
  });

  return (
    <section className="hero-warm relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      {/* Grain/noise lembut (SVG filter, tanpa gambar eksternal) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-[0.16] mix-blend-multiply"
      >
        <filter id="hero-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#hero-grain)" />
      </svg>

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
          <ButtonLink href="/daftar" variant="secondary" className="px-5 py-2">
            Daftar
          </ButtonLink>
        </nav>
      </header>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 pb-12 pt-4 sm:px-8 sm:pb-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8">
        <div className="max-w-2xl">
          <motion.p
            {...enter(0)}
            className="inline-flex max-w-xl rounded-full border border-ink/10 bg-white/60 px-4 py-2 text-[11px] font-medium leading-snug text-ink-soft shadow-card backdrop-blur-sm sm:text-xs"
          >
            Studi kasus: pengalaman belanja foundation online di retailer
            kecantikan seperti Sephora
          </motion.p>

          <motion.h1
            {...enter(0.08)}
            className="mt-6 font-display text-[2.6rem] leading-[1.05] tracking-tight text-ink sm:text-6xl lg:text-[4.2rem]"
          >
            <span className="block">Kenali shade foundation Anda.</span>
            <span className="mt-1 block">
              Temukan yang{" "}
              <span className="font-semibold italic text-accent-deep">
                benar-benar
              </span>{" "}
              cocok.
            </span>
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

        {/* Visual utama: olesan foundation organik. Di mobile berada di
            bawah teks & tombol sehingga tidak menutupi CTA. */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
          className="relative mx-auto w-full max-w-[26rem] lg:max-w-none"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/35 blur-3xl sm:h-96 sm:w-96"
          />
          <div className="relative">
            <FoundationSmears count={smearCount} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
