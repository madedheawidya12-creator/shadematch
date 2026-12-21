import Link from "next/link";
import { useActionState } from "react";
import { logoutAction } from "@/app/actions/auth";
import { quizStepSchema } from "@/lib/validators";

export default function Step4() {
  const [state, formAction, pending] = useActionState<{
    step: number;
    error?: string;
  }, FormData>(async (prev) => {
    // Step 4 menangkap budget_max, lanjut ke step 5
    return { step: 5, error: undefined };
  }, { step: 4 });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          ShadeMatch
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Kuis Profil Kulit - Langkah 4
        </h1>
        <p className="text-sm text-neutral-600">
          Tentukan budget maksimum yang Anda tetapkan untuk foundation/concealer (dalam Rupiah).
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="step" value={state.step} />

        <div>
          <label htmlFor="budgetMax" className="text-sm font-medium">
            Budget Maksimal (IDR)
          </label>
          <input
            id="budgetMax"
            name="value"
            type="number"
            min="1"
            required
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
            placeholder="Contoh: 300000"
          />
        </div>

        {state.error ? (
          <p role="alert" className="text-sm text-red-700">
            {state.error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-full bg-neutral-900 px-5 py-3 text-sm font-medium text-white transition:hover:bg-neutral-700 disabled:opacity-60">
            {pending ? "Memproses..." : "Lanjut ke Langkah 5"}
        </button>
      </form>

      <div className="mt-6 text-sm text-neutral-500">
        <Link
          href="/(customer)/kuis/step3-page"
          className="font-medium text-neutral-400 hover:text-neutral-900"
        >
          Kembali ke Langkah 3
        </Link>
        <span className="mx-2 text-neutral-400">|</span>
        <Link
          href="/(customer)/kuis/step5-page"
          className="font-medium text-neutral-400 hover:text-neutral-900"
        >
          Lanjut ke Langkah 5 (Finish & Hasil)
        </Link>
      </div>
    </main>
  );
}
