"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { saveShadeAction } from "@/app/(admin)/admin/shade/actions";
import type { AdminActionState } from "@/lib/admin-action-state";

type ShadeInitial = {
  id: string;
  productId: string;
  code: string;
  name: string;
  hex: string;
  undertone: string;
  depth: number;
};

export function ShadeForm({
  products,
  initial,
}: {
  products: { id: string; label: string }[];
  initial?: ShadeInitial;
}) {
  const router = useRouter();
  const [hex, setHex] = useState(initial?.hex ?? "#c9a88a");
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    saveShadeAction,
    undefined,
  );

  useEffect(() => {
    if (state?.success) router.refresh();
  }, [state?.success, router]);

  const colorValue = /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : "#000000";

  return (
    <form action={formAction} className="space-y-3">
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}

      <div className="space-y-1.5">
        <label htmlFor="shade-product" className="text-sm font-medium">
          Produk
        </label>
        <select
          id="shade-product"
          name="productId"
          required
          defaultValue={initial?.productId ?? ""}
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
        >
          <option value="" disabled>
            -- Pilih produk --
          </option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="shade-code" className="text-sm font-medium">
            Kode shade
          </label>
          <input
            id="shade-code"
            name="code"
            type="text"
            required
            maxLength={50}
            defaultValue={initial?.code ?? ""}
            placeholder="Contoh: LB-F1-01"
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="shade-name" className="text-sm font-medium">
            Nama shade
          </label>
          <input
            id="shade-name"
            name="name"
            type="text"
            required
            maxLength={100}
            defaultValue={initial?.name ?? ""}
            placeholder="Contoh: Porselen"
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="shade-hex-text" className="text-sm font-medium">
          Warna hex (#RRGGBB)
        </label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            aria-label="Pilih warna hex"
            value={colorValue}
            onChange={(event) => setHex(event.target.value.toUpperCase())}
            className="h-10 w-14 cursor-pointer rounded border border-neutral-300 bg-white p-1"
          />
          <input
            id="shade-hex-text"
            name="hex"
            type="text"
            required
            value={hex}
            onChange={(event) => setHex(event.target.value)}
            placeholder="#C9A88A"
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-sm uppercase outline-none focus:border-neutral-900"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-neutral-500">
          <span
            className="inline-block h-5 w-10 rounded border border-neutral-300"
            style={{ backgroundColor: colorValue }}
            aria-hidden="true"
          />
          <span>Pratinjau warna {hex}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="shade-undertone" className="text-sm font-medium">
            Undertone
          </label>
          <select
            id="shade-undertone"
            name="undertone"
            required
            defaultValue={initial?.undertone ?? "NEUTRAL"}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          >
            <option value="WARM">Warm</option>
            <option value="COOL">Cool</option>
            <option value="NEUTRAL">Neutral</option>
            <option value="OLIVE">Olive</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="shade-depth" className="text-sm font-medium">
            Depth (1-10)
          </label>
          <select
            id="shade-depth"
            name="depth"
            required
            defaultValue={initial?.depth ? String(initial.depth) : "5"}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          >
            {Array.from({ length: 10 }, (_, index) => index + 1).map((depth) => (
              <option key={depth} value={String(depth)}>
                {depth}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-neutral-500">
        Nilai CIELAB (L*, a*, b*) dihitung otomatis dari warna hex saat shade
        disimpan.
      </p>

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
              : "Tambah Shade"}
        </button>
        {initial ? (
          <Link
            href="/admin/shade"
            className="rounded-full border border-neutral-300 px-4 py-2.5 text-sm font-medium hover:border-neutral-900"
          >
            Batal Edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}
