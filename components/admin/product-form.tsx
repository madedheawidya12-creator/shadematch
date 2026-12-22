"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { saveProductAction } from "@/app/(admin)/admin/produk/actions";
import type { AdminActionState } from "@/lib/admin-action-state";

const SKIN_TYPE_OPTIONS = [
  { value: "OILY", label: "Oily (berminyak)" },
  { value: "DRY", label: "Dry (kering)" },
  { value: "COMBINATION", label: "Combination (kombinasi)" },
  { value: "NORMAL", label: "Normal (seimbang)" },
  { value: "SENSITIVE", label: "Sensitive (sensitif)" },
];

type ProductInitial = {
  id: string;
  brandId: string;
  name: string;
  category: string;
  price: number;
  finish: string;
  skinTypes: string[];
};

export function ProductForm({
  brands,
  initial,
}: {
  brands: { id: string; name: string }[];
  initial?: ProductInitial;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    saveProductAction,
    undefined,
  );

  useEffect(() => {
    if (state?.success) router.refresh();
  }, [state?.success, router]);

  return (
    <form action={formAction} className="space-y-3">
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}

      <div className="space-y-1.5">
        <label htmlFor="product-brand" className="text-sm font-medium">
          Brand
        </label>
        <select
          id="product-brand"
          name="brandId"
          required
          defaultValue={initial?.brandId ?? ""}
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
        >
          <option value="" disabled>
            -- Pilih brand --
          </option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="product-name" className="text-sm font-medium">
          Nama produk
        </label>
        <input
          id="product-name"
          name="name"
          type="text"
          required
          maxLength={120}
          defaultValue={initial?.name ?? ""}
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="product-category" className="text-sm font-medium">
            Kategori
          </label>
          <select
            id="product-category"
            name="category"
            required
            defaultValue={initial?.category ?? "FOUNDATION"}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          >
            <option value="FOUNDATION">Foundation</option>
            <option value="CONCEALER">Concealer</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="product-finish" className="text-sm font-medium">
            Finish
          </label>
          <select
            id="product-finish"
            name="finish"
            required
            defaultValue={initial?.finish ?? "NATURAL"}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          >
            <option value="MATTE">Matte</option>
            <option value="NATURAL">Natural</option>
            <option value="DEWY">Dewy</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="product-price" className="text-sm font-medium">
          Harga (IDR)
        </label>
        <input
          id="product-price"
          name="price"
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          required
          defaultValue={initial?.price ?? ""}
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
        />
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium">Jenis kulit yang cocok</legend>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {SKIN_TYPE_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-2 text-sm text-neutral-700"
            >
              <input
                type="checkbox"
                name="skinTypes"
                value={option.value}
                defaultChecked={initial?.skinTypes.includes(option.value) ?? false}
                className="h-4 w-4 accent-neutral-900"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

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
              : "Tambah Produk"}
        </button>
        {initial ? (
          <Link
            href="/admin/produk"
            className="rounded-full border border-neutral-300 px-4 py-2.5 text-sm font-medium hover:border-neutral-900"
          >
            Batal Edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}
