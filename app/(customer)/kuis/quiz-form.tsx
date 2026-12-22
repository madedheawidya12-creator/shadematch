"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const DEPTH_LABELS = [
  "Porcelain",
  "Fair",
  "Light",
  "Light Medium",
  "Medium",
  "Tan",
  "Deep Tan",
  "Rich",
  "Deep",
  "Espresso",
];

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
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<QuizState>(INITIAL_STATE);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof QuizState>(key: K, value: QuizState[K]) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setError(null);
  }

  function validateStep(): boolean {
    if (step === 1 && !answers.depth) {
      setError("Pilih tingkat kecerahan kulit Anda.");
      return false;
    }
    if (step === 2 && !answers.undertone) {
      setError("Pilih undertone kulit Anda.");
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

  function handleNext() {
    if (!validateStep()) return;
    if (step < 5) {
      setStep((prev) => prev + 1);
      return;
    }
    const params = new URLSearchParams({
      depth: answers.depth,
      undertone: answers.undertone,
      skinType: answers.skinType,
      budgetMax: answers.budgetMax,
      finish: answers.finish,
    });
    router.push(`/hasil?${params.toString()}`);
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
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Tingkat kecerahan kulit</h2>
          <p className="text-sm text-neutral-600">
            Pilih skala 1-10 (1 = paling terang, 10 = paling gelap).
          </p>
          <select
            aria-label="Depth kulit"
            value={answers.depth}
            onChange={(e) => update("depth", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          >
            <option value="" disabled>
              -- Pilih depth --
            </option>
            {Array.from({ length: 10 }, (_, i) => i + 1).map((d) => (
              <option key={d} value={String(d)}>
                {d} — {DEPTH_LABELS[d - 1]}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Undertone kulit</h2>
          <p className="text-sm text-neutral-600">
            Pilih suhu warna kulit Anda.
          </p>
          <select
            aria-label="Undertone kulit"
            value={answers.undertone}
            onChange={(e) => update("undertone", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          >
            <option value="" disabled>
              -- Pilih undertone --
            </option>
            <option value="warm">Warm - kuning/keemasan dominan</option>
            <option value="cool">Cool - merah/pink dominan</option>
            <option value="neutral">Neutral - di antara warm dan cool</option>
            <option value="olive">Olive - hijau-kekuningan</option>
          </select>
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
          className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-700"
        >
          {step === 5 ? "Lihat Hasil Rekomendasi" : "Lanjut"}
        </button>
      </div>
    </section>
  );
}
