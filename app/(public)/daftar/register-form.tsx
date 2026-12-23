"use client";

import { useActionState } from "react";
import { registerAction, type AuthActionState } from "@/app/actions/auth";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    registerAction,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="name" className="text-sm font-medium">
          Nama
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          minLength={2}
          className="w-full rounded-xl border border-ink/15 bg-cream/60 px-3.5 py-2.5 text-sm text-ink outline-none transition duration-200 focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/20"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-xl border border-ink/15 bg-cream/60 px-3.5 py-2.5 text-sm text-ink outline-none transition duration-200 focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/20"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          className="w-full rounded-xl border border-ink/15 bg-cream/60 px-3.5 py-2.5 text-sm text-ink outline-none transition duration-200 focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/20"
        />
        <p className="text-xs text-ink-soft">Minimal 8 karakter.</p>
      </div>

      {state?.error ? (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream shadow-card transition duration-300 hover:-translate-y-0.5 hover:bg-ink/90 hover:shadow-glow disabled:opacity-60 disabled:hover:translate-y-0"
      >
        {pending ? "Memproses..." : "Daftar"}
      </button>
    </form>
  );
}
