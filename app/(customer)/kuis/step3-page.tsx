import Link from "next/link";
import { useActionState } from "react";
import { logoutAction } from "@/app/actions/auth";
import { quizStepSchema } from "@/lib/validators";

export default function Step3() {
  const [state, formAction, pending] = useActionState<{
    step: number;
    error?: string;
  }, FormData>(async (prev) => {
    // Step 3 menangkap skin_type, lanjut ke step 4
    return { step: 4, error: undefined };
  }, { step: 3 });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          ShadeMatch
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Kuis Profil Kulit - Langkah 3
        </h1>
        <p className="text-sm text-neutral-600">
          Pilih jenis kulit Anda.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="step" value={state.step} />

        <div>
          <label htmlFor="skinType" className="text-sm font-medium">
            Jenis kulit
          </label>
          <select
            id="skinType"
            name="value"
            required
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          >
            <option value="" disabled>-- Pilih jenis kulit --</option>
            <option value="oily">Oily - Kulit berminyak</option>
            <option value="dry">Dry - Kulit kering</option>
            <option value="combination">Combination - Kombinasi</option>
            <option value="normal">Normal - Seimbang</option>
            <option value="sensitive">Sensitive - Sensitif</option>
          </select>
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
            {pending ? "Memproses..." : "Lanjut ke Langkah 4"}
        </button>
      </form>

      <div className="mt-6 text-sm text-neutral-500">
        <Link
          href="/(customer)/kuis/step2-page"
          className="font-medium text-neutral-400 hover:text-neutral-900"
        >
          Kembali ke Langkah 2
        </Link>
        <span className="mx-2 text-neutral-400">|</span>
        <Link
          href="/(customer)/kuis/step4-page"
          className="font-medium text-neutral-400 hover:text-neutral-900"
        >
          Lanjut ke Langkah 4
        </Link>
      </div>
    </main>
  );
}
