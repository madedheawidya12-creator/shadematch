import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SwatchStrip, type SwatchItem } from "@/components/landing/swatch-strip";

type HeroProps = {
  swatches: readonly SwatchItem[];
};

// Hero landing: header mini, tagline, tombol utama, dan deretan swatch
// yang muncul bergantian (stagger animation dari globals.css).
export function Hero({ swatches }: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-neutral-200">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <div className="flex items-center gap-4 text-sm">
          <Link
            href="/login"
            className="font-medium text-neutral-600 transition hover:text-ink"
          >
            Masuk
          </Link>
          <Link
            href="/daftar"
            className="rounded-full border border-neutral-300 px-4 py-1.5 font-medium transition hover:border-ink"
          >
            Daftar
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-16">
        <div className="max-w-2xl">
          <p
            className="anim-fade-up text-xs font-medium uppercase tracking-[0.25em] text-accent-deep"
            style={{ animationDelay: "0ms" }}
          >
            Rekomendasi shade berbasis CIELAB
          </p>
          <h1
            className="anim-fade-up mt-4 font-display text-4xl leading-[1.1] tracking-tight sm:text-6xl"
            style={{ animationDelay: "80ms" }}
          >
            Temukan shade yang benar-benar cocok.
          </h1>
          <p
            className="anim-fade-up mt-5 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg"
            style={{ animationDelay: "160ms" }}
          >
            Jawab lima pertanyaan singkat tentang kulit Anda, lalu lihat lima
            shade foundation dan concealer teratas beserta alasan
            kecocokannya. Seluruh data dummy untuk keperluan pembelajaran.
          </p>
          <div
            className="anim-fade-up mt-7 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "240ms" }}
          >
            <Link
              href="/daftar"
              className="rounded-full bg-ink px-7 py-3 text-sm font-medium text-white transition duration-300 hover:bg-neutral-700"
            >
              Mulai kuis kulit
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-neutral-300 px-7 py-3 text-sm font-medium transition duration-300 hover:border-ink"
            >
              Sudah punya akun? Masuk
            </Link>
          </div>
        </div>

        <div className="mt-12 max-w-3xl sm:mt-16">
          <p className="anim-fade-up mb-4 text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
            Rentang warna kulit (depth 1–10)
          </p>
          <SwatchStrip items={swatches} />
        </div>
      </div>
    </section>
  );
}
