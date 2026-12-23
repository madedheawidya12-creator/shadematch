"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { labFromDepth, labToHex } from "@/lib/recommender/color";
import { DEPTH_OPTIONS } from "@/lib/quiz-options";
import { buttonStyles } from "@/components/ui/button";
import { submitQuizAction } from "./actions";

// Warna swatch depth memakai a*/b* netral dari rumus PRD (lewat labFromDepth).
const DEPTH_CARDS = DEPTH_OPTIONS.map((option) => {
  const { L, a, b } = labFromDepth(option.depth, "neutral");
  return { ...option, hex: labToHex(L, a, b) };
});

const CATEGORY_OPTIONS = [
  {
    value: "foundation",
    label: "Foundation",
    description: "Meratakan warna kulit wajah secara keseluruhan.",
  },
  {
    value: "concealer",
    label: "Concealer",
    description: "Menutup noda dan area tertentu dengan coverage lebih pekat.",
  },
] as const;

const UNDERTONE_OPTIONS = [
  {
    value: "warm",
    label: "Warm",
    description: "Kuning/keemasan dominan",
  },
  {
    value: "cool",
    label: "Cool",
    description: "Merah/pink dominan, kuning rendah",
  },
  {
    value: "neutral",
    label: "Neutral",
    description: "Di antara warm dan cool",
  },
  {
    value: "olive",
    label: "Olive",
    description: "Hijau-kekuningan",
  },
] as const;

const UNDERTONE_SWATCHES = UNDERTONE_OPTIONS.map((option) => {
  const { L, a, b } = labFromDepth(5, option.value);
  return { ...option, hex: labToHex(L, a, b) };
});

type QuizState = {
  category: string;
  depth: string;
  undertone: string;
  skinType: string;
  budgetMax: string;
  finish: string;
};

const INITIAL_STATE: QuizState = {
  category: "",
  depth: "",
  undertone: "",
  skinType: "",
  budgetMax: "",
  finish: "",
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function QuizForm() {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [answers, setAnswers] = useState<QuizState>(INITIAL_STATE);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function update<K extends keyof QuizState>(key: K, value: QuizState[K]) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setError(null);
  }

  function goToStep(next: number) {
    setDirection(next >= step ? 1 : -1);
    setStep(next);
  }

  function validateStep(): boolean {
    if (step === 1 && !answers.category) {
      setError("Pilih jenis produk: Foundation atau Concealer.");
      return false;
    }
    if (step === 2 && !answers.depth) {
      setError("Pilih kartu depth yang paling mendekati warna kulit Anda.");
      return false;
    }
    if (step === 3 && !answers.undertone) {
      setError("Pilih undertone kulit Anda atau 'Saya tidak tahu'.");
      return false;
    }
    if (step === 4 && !answers.skinType) {
      setError("Pilih jenis kulit Anda.");
      return false;
    }
    if (step === 5) {
      const budget = Number(answers.budgetMax);
      if (!Number.isFinite(budget) || budget <= 0) {
        setError("Masukkan budget maksimal yang valid (lebih dari 0).");
        return false;
      }
    }
    return true;
  }

  async function handleNext() {
    if (!validateStep()) return;
    if (step < 6) {
      goToStep(step + 1);
      return;
    }
    // "Saya tidak tahu" dipetakan ke neutral sesuai kesepakatan UX.
    const undertone =
      answers.undertone === "unknown" ? "neutral" : answers.undertone;
    setError(null);
    setPending(true);
    try {
      const result = await submitQuizAction({
        category: answers.category,
        depth: Number(answers.depth),
        undertone,
        skinType: answers.skinType,
        budgetMax: Number(answers.budgetMax),
        finish: answers.finish || undefined,
      });
      if (result?.error) {
        setError(result.error);
        setPending(false);
      }
    } catch (err) {
      // redirect dari server action diteruskan sebagai error khusus Next.js.
      if (err instanceof Error && err.message.includes("NEXT_REDIRECT")) {
        throw err;
      }
      setError("Gagal menyimpan hasil kuis. Silakan coba lagi.");
      setPending(false);
    }
  }

  // Transisi langkah: slide + fade; tanpa geser saat reduced motion.
  const stepVariants: Variants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: reduceMotion ? 0 : dir * 26,
    }),
    center: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.3, ease: EASE },
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: reduceMotion ? 0 : dir * -26,
      transition: { duration: 0.2, ease: "easeIn" },
    }),
  };

  const hoverLift = reduceMotion ? undefined : { y: -4 };
  const tapScale = reduceMotion ? undefined : { scale: 0.98 };
  const inputClass =
    "w-full rounded-xl border border-ink/15 bg-cream/60 px-3.5 py-2.5 text-sm text-ink outline-none transition duration-200 focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/20";
  const checkBadge = (
    <motion.span
      initial={reduceMotion ? false : { scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="absolute right-2 top-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-cream shadow-card"
      aria-hidden="true"
    >
      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
        <path
          d="M2.5 6.2l2.3 2.3 4.7-5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.span>
  );

  return (
    <section className="space-y-6">
      {/* Progress bar beranimasi */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-ink">Langkah {step} dari 6</span>
          <span className="text-ink-soft">{Math.round((step / 6) * 100)}%</span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-ink/10"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={6}
          aria-valuenow={step}
          aria-label="Kemajuan kuis"
        >
          <motion.div
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-accent via-rose to-peach"
            initial={reduceMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: step / 6 }}
            transition={{ duration: 0.45, ease: EASE }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div
          key={step}
          custom={direction}
          variants={stepVariants}
          initial={reduceMotion ? false : "enter"}
          animate="center"
          exit="exit"
        >
          {step === 1 ? (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl tracking-tight">
                  Jenis produk
                </h2>
                <p className="text-sm text-ink-soft">
                  Pilih produk yang ingin Anda cari shade-nya.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CATEGORY_OPTIONS.map((option) => {
                  const selected = answers.category === option.value;
                  return (
                    <motion.button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => update("category", option.value)}
                      whileHover={hoverLift}
                      whileTap={tapScale}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className={`relative flex h-full flex-col items-start gap-2 rounded-2xl border-2 p-4 pr-10 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cream ${
                        selected
                          ? "border-accent bg-accent-soft/50 shadow-card ring-2 ring-accent/20"
                          : "border-ink/10 bg-white/70 hover:border-accent/50 hover:shadow-card"
                      }`}
                    >
                      {selected ? checkBadge : null}
                      <span className="font-display text-xl leading-tight text-ink">
                        {option.label}
                      </span>
                      <span className="text-xs leading-relaxed text-ink-soft">
                        {option.description}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl tracking-tight">
                  Tingkat kecerahan kulit
                </h2>
                <p className="text-sm text-ink-soft">
                  Pilih satu kartu yang paling mendekati warna kulit Anda.
                </p>
              </div>

              <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {DEPTH_CARDS.map((card) => {
                  const selected = answers.depth === String(card.depth);
                  return (
                    <motion.button
                      key={card.depth}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => update("depth", String(card.depth))}
                      whileHover={hoverLift}
                      whileTap={tapScale}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className={`relative flex h-full flex-col items-start gap-2 rounded-2xl border-2 p-3 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cream ${
                        selected
                          ? "border-accent bg-accent-soft/50 shadow-card ring-2 ring-accent/20"
                          : "border-ink/10 bg-white/70 hover:border-accent/50 hover:shadow-card"
                      }`}
                    >
                      {selected ? checkBadge : null}
                      <span
                        className="h-16 w-full rounded-xl border border-ink/10 shadow-inner"
                        style={{ backgroundColor: card.hex }}
                        aria-hidden="true"
                      />
                      <span className="whitespace-nowrap text-[11px] font-medium uppercase tracking-wide text-ink-soft">
                        Depth {card.depth}
                      </span>
                      <span className="font-display text-base leading-tight text-ink">
                        {card.name}
                      </span>
                      <span className="break-words text-xs leading-snug text-ink-soft">
                        {card.description}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              <p className="rounded-2xl border border-ink/10 bg-ivory/70 p-3.5 text-xs leading-relaxed text-ink-soft">
                Bandingkan dengan kulit leher atau bagian dalam lengan di
                cahaya alami. Warna di layar hanya perkiraan.
              </p>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl tracking-tight">
                  Undertone kulit
                </h2>
                <p className="text-sm text-ink-soft">
                  Pilih suhu warna kulit Anda.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {UNDERTONE_SWATCHES.map((option) => {
                  const selected = answers.undertone === option.value;
                  return (
                    <motion.button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => update("undertone", option.value)}
                      whileHover={hoverLift}
                      whileTap={tapScale}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className={`relative flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cream ${
                        selected
                          ? "border-accent bg-accent-soft/50 shadow-card ring-2 ring-accent/20"
                          : "border-ink/10 bg-white/70 hover:border-accent/50 hover:shadow-card"
                      }`}
                    >
                      {selected ? checkBadge : null}
                      <span
                        className="h-12 w-12 shrink-0 rounded-full border-2 border-white shadow-card"
                        style={{ backgroundColor: option.hex }}
                        aria-hidden="true"
                      />
                      <span className="space-y-0.5 pr-5">
                        <span className="block font-display text-lg leading-tight text-ink">
                          {option.label}
                        </span>
                        <span className="block text-xs text-ink-soft">
                          {option.description}
                        </span>
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              <motion.button
                type="button"
                aria-pressed={answers.undertone === "unknown"}
                onClick={() => update("undertone", "unknown")}
                whileHover={hoverLift}
                whileTap={tapScale}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className={`relative w-full rounded-2xl border-2 px-4 py-3.5 text-left text-sm transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cream ${
                  answers.undertone === "unknown"
                    ? "border-accent bg-accent-soft/50 shadow-card ring-2 ring-accent/20"
                    : "border-ink/10 bg-white/70 hover:border-accent/50 hover:shadow-card"
                }`}
              >
                {answers.undertone === "unknown" ? checkBadge : null}
                <span className="font-medium text-ink">Saya tidak tahu</span>
                <span className="ml-2 text-xs text-ink-soft">
                  Hasil akan memakai undertone neutral.
                </span>
              </motion.button>

              {answers.undertone === "unknown" ? (
                <p className="rounded-2xl border border-ink/10 bg-ivory/70 p-3.5 text-xs leading-relaxed text-ink-soft">
                  Catatan: karena Anda belum yakin, rekomendasi ini memakai
                  undertone <span className="font-semibold text-ink">neutral</span>.
                </p>
              ) : null}

              <div className="rounded-2xl border border-ink/10 bg-white/60 p-4">
                <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent-deep">
                  Cara mengecek undertone
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-relaxed text-ink-soft">
                  <li>
                    <span className="font-medium text-ink">
                      Tes urat nadi:
                    </span>{" "}
                    urat kehijauan cenderung warm, kebiruan/keunguan cenderung
                    cool, dan campuran keduanya cenderung neutral.
                  </li>
                  <li>
                    <span className="font-medium text-ink">
                      Tes perhiasan:
                    </span>{" "}
                    emas terlihat lebih cocok untuk warm, perak untuk cool.
                  </li>
                  <li>
                    <span className="font-medium text-ink">
                      Tes baju putih vs off-white:
                    </span>{" "}
                    jika putih murni lebih menyegarkan biasanya cool, sedangkan
                    off-white/cream lebih cocok untuk warm.
                  </li>
                </ul>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl tracking-tight">
                  Jenis kulit
                </h2>
                <p className="text-sm text-ink-soft">Pilih jenis kulit Anda.</p>
              </div>
              <select
                aria-label="Jenis kulit"
                value={answers.skinType}
                onChange={(e) => update("skinType", e.target.value)}
                className={inputClass}
              >
                <option value="" disabled>
                  -- Pilih jenis kulit --
                </option>
                <option value="oily">Oily - berminyak</option>
                <option value="dry">Dry - kering</option>
                <option value="combination">Combination - kombinasi</option>
                <option value="normal">Normal - seimbang</option>
                <option value="sensitive">Sensitive - sensitif</option>
              </select>
            </div>
          ) : null}

          {step === 5 ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl tracking-tight">
                  Budget maksimal
                </h2>
                <p className="text-sm text-ink-soft">
                  Masukkan budget maksimal dalam Rupiah (IDR).
                </p>
              </div>
              <input
                aria-label="Budget maksimal"
                type="number"
                min="1"
                inputMode="numeric"
                value={answers.budgetMax}
                onChange={(e) => update("budgetMax", e.target.value)}
                placeholder="Contoh: 300000"
                className={inputClass}
              />
            </div>
          ) : null}

          {step === 6 ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl tracking-tight">
                  Finish produk (opsional)
                </h2>
                <p className="text-sm text-ink-soft">
                  Pilih finish yang Anda inginkan, atau lewati jika tidak yakin.
                </p>
              </div>
              <select
                aria-label="Finish produk"
                value={answers.finish}
                onChange={(e) => update("finish", e.target.value)}
                className={inputClass}
              >
                <option value="">Tidak yakin / abaikan</option>
                <option value="matte">Matte</option>
                <option value="natural">Natural</option>
                <option value="dewy">Dewy</option>
              </select>
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-3 border-t border-ink/10 pt-5">
        {step > 1 ? (
          <motion.button
            type="button"
            onClick={() => goToStep(step - 1)}
            whileTap={tapScale}
            className={buttonStyles({
              variant: "secondary",
              className: "px-5 py-2.5",
            })}
          >
            Kembali
          </motion.button>
        ) : (
          <Link
            href="/dashboard"
            className={buttonStyles({
              variant: "secondary",
              className: "px-5 py-2.5",
            })}
          >
            Batal
          </Link>
        )}
        <motion.button
          type="button"
          onClick={handleNext}
          disabled={pending}
          whileTap={tapScale}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-cream shadow-card transition duration-300 hover:bg-ink/90 hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:opacity-60"
        >
          {pending
            ? "Menyimpan hasil..."
            : step === 6
              ? "Lihat Hasil Rekomendasi"
              : "Lanjut"}
          {!pending ? (
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : null}
        </motion.button>
      </div>
    </section>
  );
}
