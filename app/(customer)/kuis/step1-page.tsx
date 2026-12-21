import Link from "next/link";
import { useActionState } from "react";
import { logoutAction } from "@/app/actions/auth";
import { quizStepSchema } from "@/lib/validators";

export default function Step1() {
  const [state, formAction, pending] = useActionState<{
    step: number;
    error?: string;
  }, FormData>(async (prev) => {
    // Step 1 hanya menangani depth, lanjut ke step 2
    return { step: 2, error: undefined };
  }, { step: 1 });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          ShadeMatch
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Kuis Profil Kulit - Langkah 1
        </h1>
        <p className="text-sm text-neutral-600">
          Pilih tingkat kecerahan kulit Anda (skala 1-10, 1 = paling terang, 10 = paling gelap).
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <input
          type="hidden"
          name="step"
          value={state.step}
        />

        <div>
          <label htmlFor="depth" className="text-sm font-medium">
            Tingkat kecerahan (depth)
          </label>
          <select
            id="depth"
            name="value"
            required
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          >
            <option value="" disabled>-- Pilih depth --</option>
            {Array.from({ length: 10 }, (_, i) => i + 1).map((d) => (
              <option key={d} value={String(d)}>
                {d} — {["Porcelain", "Fair", "Light", "Light Medium", "Medium",
                  "Tan", "Deep Tan", "Rich", "Deep", "Espresso"][d - 1]}
              </option>
            ))}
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
            {pending ? "Memproses..." : "Lanjut ke Langkah 2"}
        </button>
      </form>

      <div className="mt-6 text-sm text-neutral-500">
        <Link
          href="/"
          className="font-medium text-neutral-400 hover:text-neutral-900"
        >
          Kembali ke homepage
        </Link>
      </div>
    </main>
  );
}
