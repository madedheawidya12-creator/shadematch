"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ProductBottle, type BottleCategory } from "@/components/product/product-bottle";
import { FavoriteButton } from "@/components/favorite-button";
import { FeedbackButtons } from "@/components/feedback-buttons";
import { Badge } from "@/components/ui/badge";
import type { BrandStyleKey } from "@/lib/brand-style";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type RecommendationCardProps = {
  rank: number;
  recommendationId: string;
  shadeId: string;
  shadeCode: string;
  shadeName: string;
  shadeHex: string;
  productName: string;
  brandName: string;
  category: BottleCategory;
  price: number;
  finishLabel: string;
  brandStyle: BrandStyleKey;
  /** Skor tampilan 0-100. */
  score: number;
  scoreLabel: string;
  reason: string;
  reasonSource: "ai" | "template";
  isFavorite: boolean;
  initialIsMatch: boolean | null;
  initialNote: string | null;
  index: number;
};

// Kartu rekomendasi besar: botol di kiri + swatch berkode di sampingnya,
// bar skor beranimasi saat muncul, dan aksi favorit/feedback.
// Peringkat 1 mendapat badge "Paling cocok" dan sorotan.
export function RecommendationCard({
  rank,
  recommendationId,
  shadeId,
  shadeCode,
  shadeName,
  shadeHex,
  productName,
  brandName,
  category,
  price,
  finishLabel,
  brandStyle,
  score,
  scoreLabel,
  reason,
  reasonSource,
  isFavorite,
  initialIsMatch,
  initialNote,
  index,
}: RecommendationCardProps) {
  const reduceMotion = useReducedMotion();
  const featured = rank === 1;
  const safeScore = Math.max(0, Math.min(100, score));

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: EASE, delay: index * 0.08 }}
      className={`group relative flex flex-col overflow-hidden rounded-[2rem] border bg-white/80 p-5 shadow-card backdrop-blur-sm transition-shadow duration-300 hover:shadow-soft sm:p-6 ${
        featured
          ? "border-accent/45 ring-1 ring-accent/20 lg:col-span-2"
          : "border-ink/10"
      }`}
    >
      {featured ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-gradient-to-br from-peach/60 via-blush/40 to-transparent blur-3xl"
        />
      ) : null}

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-stretch">
        {/* Panel visual: ilustrasi botol + swatch shade */}
        <div
          className={`relative flex shrink-0 items-end justify-center gap-3 overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-accent-soft/80 via-cream to-ivory px-4 pb-4 pt-5 sm:w-48 ${
            featured ? "sm:w-60" : ""
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 bottom-4 h-10 rounded-full bg-ink/10 blur-xl"
          />
          <ProductBottle
            hex={shadeHex}
            category={category}
            brandStyle={brandStyle}
            floating={false}
            className={
              featured
                ? "relative z-10 h-56 w-auto sm:h-64"
                : "relative z-10 h-44 w-auto sm:h-48"
            }
          />
          <div className="relative z-10 flex flex-col items-center gap-1.5 pb-1">
            <span
              className="h-12 w-12 rounded-full border-2 border-white shadow-card sm:h-14 sm:w-14"
              style={{ backgroundColor: shadeHex }}
              role="img"
              aria-label={`Swatch ${shadeName} (${shadeCode})`}
            />
            <span className="rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-ink">
              {shadeCode}
            </span>
            <span className="max-w-[5.5rem] text-center text-[10px] leading-tight text-ink-soft">
              {shadeName}
            </span>
          </div>
        </div>

        {/* Konten rekomendasi */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{brandName}</Badge>
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-soft">
              Peringkat {rank}
            </span>
            {featured ? (
              <Badge tone="dark" className="ml-auto">
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M6 1l1.5 3.2L11 4.7 8.5 7.2 9 10.7 6 9 3 10.7l.5-3.5L1 4.7l3.5-.5L6 1z"
                    fill="currentColor"
                  />
                </svg>
                Paling cocok
              </Badge>
            ) : null}
          </div>

          <h2
            className={`mt-3 font-display leading-tight tracking-tight ${
              featured ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl"
            }`}
          >
            {shadeName}
          </h2>
          <p className="mt-1.5 text-sm text-ink-soft">
            {productName} · {finishLabel} ·{" "}
            <span className="font-medium text-ink">{shadeCode}</span>
          </p>
          <p className="mt-2 text-base font-semibold text-ink">
            IDR {price.toLocaleString("id-ID")}
          </p>

          {/* Bar skor beranimasi (scaleX, terisi saat muncul) */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-ink-soft">Skor kecocokan</span>
              <span className="font-semibold text-ink">
                {scoreLabel}/100
              </span>
            </div>
            <div
              className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-ink/10"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(safeScore)}
              aria-label={`Skor ${shadeName}`}
            >
              <motion.div
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-accent via-rose to-peach"
                initial={reduceMotion ? false : { scaleX: 0 }}
                whileInView={{ scaleX: safeScore / 100 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}
              />
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-ink/10 bg-cream/70 p-3.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                reasonSource === "ai"
                  ? "bg-accent-soft text-accent-deep"
                  : "bg-ink/5 text-ink-soft"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  reasonSource === "ai" ? "bg-accent" : "bg-ink/30"
                }`}
              />
              {reasonSource === "ai" ? "Alasan AI" : "Alasan template"}
            </span>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {reason}
            </p>
          </div>

          <div className="mt-auto pt-5">
            <div className="flex flex-wrap items-center gap-3">
              <FavoriteButton
                shadeId={shadeId}
                initialFavorite={isFavorite}
              />
              <Link
                href={`/shade/${shadeId}`}
                className="text-xs font-medium text-ink-soft underline underline-offset-4 transition hover:text-accent-deep"
              >
                Lihat detail shade
              </Link>
            </div>

            <FeedbackButtons
              recommendationId={recommendationId}
              initialIsMatch={initialIsMatch}
              initialNote={initialNote}
            />
          </div>
        </div>
      </div>
    </motion.article>
  );
}
