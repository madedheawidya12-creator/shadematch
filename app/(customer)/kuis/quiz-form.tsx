"use client";

import Link from "next/link";
import { useState } from "react";
import { labFromDepth, labToHex } from "@/lib/recommender/color";
import { DEPTH_OPTIONS } from "@/lib/quiz-options";
import { submitQuizAction } from "./actions";

// Warna swatch depth memakai a*/b* netral dari rumus PRD (lewat labFromDepth).
const DEPTH_CARDS = DEPTH_OPTIONS.map((option) => {
  const { L, a, b } = labFromDepth(option.depth, "neutral");
  return { ...option, hex: labToHex(L, a, b) };
});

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
  depth: string;
  undertone: string;
  skinType: string;
  budgetMax: string;
  finish: string;
};

const INITIAL_STATE: QuizState = {
  depth: "",
  undertone: "",
  skinType: "",
  budgetMax: "",
  finish: "",
};

export function QuizForm() {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<QuizState>(INITIAL_STATE);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function update<K extends keyof QuizState>(key: K, value: QuizState[K]) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setError(null);
  }

  function validateStep(): boolean {
    if (step === 1 && !answers.depth) {
      setError("Pilih kartu depth yang paling mendekati warna kulit Anda.");
      return false;
    }
    if (step === 2 && !answers.undertone) {
      setError("Pilih undertone kulit Anda atau 'Saya tidak tahu'.");
      return false;
    }
    if (step === 3 && !answers.skinType) {
      setError("Pilih jenis kulit Anda.");
      return false;
    }
    if (step === 4) {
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
    if (step < 5) {
      setStep((prev) => prev + 1);
      return;
    }
    // "Saya tidak tahu" dipetakan ke neutral sesuai kesepakatan UX.
    const undertone =
      answers.undertone === "unknown" ? "neutral" : answers.undertone;
    setError(null);
    setPending(true);
    try {
      const result = await submitQuizAction({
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

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between text-xs text-neutral-500">
        <span>Langkah {step} dari 5</span>
        <div className="flex gap-1" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className={`h-1.5 w-8 rounded-full ${
                n <= step ? "bg-neutral-900" : "bg-neutral-200"
              }`}
            />
          ))}
        </div>
      </div>

      {step === 1 ? (
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold">Tingkat kecerahan kulit</h2>
            <p className="text-sm text-neutral-600">
              Pilih satu kartu yang paling mendekati warna kulit Anda.
            </p>
          </div>

          <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {DEPTH_CARDS.map((card) => {
              const selected = answers.depth === String(card.depth);
              return (
                <button
                  key={card.depth}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => update("depth", String(card.depth))}
                  className={`relative flex h-full flex-col items-start gap-2 rounded-xl border-2 p-3 text-left transition ${
                    selected
                      ? "border-black ring-2 ring-black/20"
                      : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  {selected ? (
                    <span
                      className="absolute right-2 top-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-black text-xs font-bold text-white"
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                  ) : null}
                  <span
                    className="h-16 w-full rounded-lg border border-neutral-200"
                    style={{ backgroundColor: card.hex }}
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap text-[11px] font-medium uppercase tracking-wide text-neutral-500">
                    Depth {card.depth}
                  </span>
                  <span className="text-sm font-semibold text-neutral-900">
                    {card.name}
                  </span>
                  <span className="break-words text-xs leading-snug text-neutral-600">
                    {card.description}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="rounded-lg bg-neutral-50 p-3 text-xs leading-relaxed text-neutral-600">
            Bandingkan dengan kulit leher atau bagian dalam lengan di cahaya
            alami. Warna di layar hanya perkiraan.
          </p>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold">Undertone kulit</h2>
            <p className="text-sm text-neutral-600">
              Pilih suhu warna kulit Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {UNDERTONE_SWATCHES.map((option) => {
              const selected = answers.undertone === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => update("undertone", option.value)}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                    selected
                      ? "border-neutral-900 ring-2 ring-neutral-900"
                      : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <span
                    className="h-12 w-12 shrink-0 rounded-full border border-neutral-200"
                    style={{ backgroundColor: option.hex }}
                    aria-hidden="true"
                  />
                  <span className="space-y-0.5">
                    <span className="block text-sm font-semibold text-neutral-900">
                      {option.label}
                    </span>
                    <span className="block text-xs text-neutral-600">
                      {option.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={answers.undertone === "unknown"}
            onClick={() => update("undertone", "unknown")}
            className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
              answers.undertone === "unknown"
                ? "border-neutral-900 ring-2 ring-neutral-900"
                : "border-neutral-200 hover:border-neutral-400"
            }`}
          >
            <span className="font-medium text-neutral-900">
              Saya tidak tahu
            </span>
            <span className="ml-2 text-xs text-neutral-500">
              Hasil akan memakai undertone neutral.
            </span>
          </button>

          {answers.undertone === "unknown" ? (
            <p className="rounded-lg bg-neutral-50 p-3 text-xs text-neutral-600">
              Catatan: karena Anda belum yakin, rekomendasi ini memakai
              undertone <span className="font-semibold">neutral</span>.
            </p>
          ) : null}

          <div className="rounded-xl border border-neutral-200 p-4">
            <h3 className="text-sm font-semibold text-neutral-900">
              Cara mengecek undertone
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-neutral-600">
              <li>
                <span className="font-medium text-neutral-800">
                  Tes urat nadi:
                </span>{" "}
                urat kehijauan cenderung warm, kebiruan/keunguan cenderung
                cool, dan campuran keduanya cenderung neutral.
              </li>
              <li>
                <span className="font-medium text-neutral-800">
                  Tes perhiasan:
                </span>{" "}
                emas terlihat lebih cocok untuk warm, perak untuk cool.
              </li>
              <li>
                <span className="font-medium text-neutral-800">
                  Tes baju putih vs off-white:
                </span>{" "}
                jika putih murni lebih menyegarkan biasanya cool, sedangkan
                off-white/cream lebih cocok untuk warm.
              </li>
            </ul>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Jenis kulit</h2>
          <p className="text-sm text-neutral-600">Pilih jenis kulit Anda.</p>
          <select
            aria-label="Jenis kulit"
            value={answers.skinType}
            onChange={(e) => update("skinType", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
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

      {step === 4 ? (
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Budget maksimal</h2>
          <p className="text-sm text-neutral-600">
            Masukkan budget maksimal dalam Rupiah (IDR).
          </p>
          <input
            aria-label="Budget maksimal"
            type="number"
            min="1"
            inputMode="numeric"
            value={answers.budgetMax}
            onChange={(e) => update("budgetMax", e.target.value)}
            placeholder="Contoh: 300000"
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>
      ) : null}

      {step === 5 ? (
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Finish produk (opsional)</h2>
          <p className="text-sm text-neutral-600">
            Pilih finish yang Anda inginkan, atau lewati jika tidak yakin.
          </p>
          <select
            aria-label="Finish produk"
            value={answers.finish}
            onChange={(e) => update("finish", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          >
            <option value="">Tidak yakin / abaikan</option>
            <option value="matte">Matte</option>
            <option value="natural">Natural</option>
            <option value="dewy">Dewy</option>
          </select>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((prev) => prev - 1)}
            className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-medium hover:border-neutral-900"
          >
            Kembali
          </button>
        ) : (
          <Link
            href="/dashboard"
            className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-medium hover:border-neutral-900"
          >
            Batal
          </Link>
        )}
        <button
          type="button"
          onClick={handleNext}
          disabled={pending}
          className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-60"
        >
          {pending
            ? "Menyimpan hasil..."
            : step === 5
              ? "Lihat Hasil Rekomendasi"
              : "Lanjut"}
        </button>
      </div>
    </section>
  );
}
