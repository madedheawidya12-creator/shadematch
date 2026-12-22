"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { saveBrandAction } from "@/app/(admin)/admin/brand/actions";
import type { AdminActionState } from "@/lib/admin-action-state";

export function BrandForm({
  initial,
}: {
  initial?: { id: string; name: string };
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    saveBrandAction,
    undefined,
  );

  useEffect(() => {
    if (state?.success) router.refresh();
  }, [state?.success, router]);

  return (
    <form action={formAction} className="space-y-3">
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      <div className="space-y-1.5">
        <label htmlFor="brand-name" className="text-sm font-medium">
          Nama brand
        </label>
        <input
          id="brand-name"
          name="name"
          type="text"
          required
          maxLength={80}
          defaultValue={initial?.name ?? ""}
          placeholder="Contoh: Lumi Beauty"
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
        />
      </div>

      {state?.error ? (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      ) : null}
      {state?.success ? (
        <p role="status" className="text-sm text-green-700">
          {state.success}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:opacity-60"
        >
          {pending
            ? "Menyimpan..."
            : initial
              ? "Simpan Perubahan"
              : "Tambah Brand"}
        </button>
        {initial ? (
          <Link
            href="/admin/brand"
            className="rounded-full border border-neutral-300 px-4 py-2.5 text-sm font-medium hover:border-neutral-900"
          >
            Batal Edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}
