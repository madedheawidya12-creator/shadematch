import Link from "next/link";
import { useState } from "react";
import { logoutAction } from "@/app/actions/auth";

export default function Step2() {
  const [step, setStep] = useState(2);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          ShadeMatch
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Kuis Profil Kulit - Langkah 2
        </h1>
        <p className="text-sm text-neutral-600">
          Pilih undertone (suhu warna) kulit Anda.
        </p>
      </div>

      <form>
        <select
          onChange={(e) => {
            // Logika sederhana: hanya pindah ke step 3 ketika pilihan dibuat
            setStep(3);
          }}
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
        >
          <option value="" disabled>-- Pilih undertone --</option>
          <option value="warm">Warm - Kuning/keemasan dominan</option>
          <option value="cool">Cool - Merah/Pink dominan, kuning rendah</option>
          <option value="neutral">Neutral - Di antara warm dan cool</option>
          <option value="olive">Olive - Hijau-kekuningan</option>
        </select>
      </form>

      <div className="mt-6 text-sm text-neutral-500">
        <Link
          href="/(customer)/kuis/step1-page"
          className="font-medium text-neutral-400 hover:text-neutral-900"
        >
          Kembali ke Langkah 1
        </Link>
        <span className="mx-2 text-neutral-400">|</span>
        <Link
          href="/(customer)/kuis/step3-page"
          className="font-medium text-neutral-400 hover:text-neutral-900"
        >
          Lanjut ke Langkah 3
        </Link>
      </div>
    </main>
  );
}