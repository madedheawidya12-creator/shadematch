import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ShadeForm } from "@/components/admin/shade-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteShadeAction } from "./actions";

const PAGE_SIZE = 20;
const UNDERTONES = ["WARM", "COOL", "NEUTRAL", "OLIVE"] as const;
type UndertoneValue = (typeof UNDERTONES)[number];

const UNDERTONE_LABELS: Record<string, string> = {
  WARM: "Warm",
  COOL: "Cool",
  NEUTRAL: "Neutral",
  OLIVE: "Olive",
};

export default async function AdminShadePage({
  searchParams,
}: {
  searchParams: Promise<{
    brand?: string;
    produk?: string;
    depth?: string;
    undertone?: string;
    page?: string;
    edit?: string;
  }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const params = await searchParams;
  const brandId = typeof params.brand === "string" ? params.brand : "";
  const productId = typeof params.produk === "string" ? params.produk : "";
  const depthRaw = typeof params.depth === "string" ? params.depth : "";
  const depthNumber = Number(depthRaw);
  const depthFilter =
    Number.isInteger(depthNumber) && depthNumber >= 1 && depthNumber <= 10
      ? depthNumber
      : undefined;
  const undertoneRaw =
    typeof params.undertone === "string" ? params.undertone : "";
  const undertoneFilter = (UNDERTONES as readonly string[]).includes(
    undertoneRaw,
  )
    ? (undertoneRaw as UndertoneValue)
    : undefined;
  const requestedPage = Number(params.page);
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const editId = typeof params.edit === "string" ? params.edit : "";

  const where = {
    ...(productId ? { productId } : {}),
    ...(brandId ? { product: { brandId } } : {}),
    ...(depthFilter ? { depth: depthFilter } : {}),
    ...(undertoneFilter ? { undertone: undertoneFilter } : {}),
  };

  const [brands, products, total, editingShade] = await Promise.all([
    prisma.brand.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.product.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        brand: { select: { name: true } },
      },
    }),
    prisma.shade.count({ where }),
    editId
      ? prisma.shade.findUnique({
          where: { id: editId },
          select: {
            id: true,
            productId: true,
            code: true,
            name: true,
            hex: true,
            undertone: true,
            depth: true,
          },
        })
      : Promise.resolve(null),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const shades = await prisma.shade.findMany({
    where,
    include: {
      product: {
        select: {
          name: true,
          brand: { select: { name: true } },
        },
      },
    },
    orderBy: { code: "asc" },
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  const productOptions = products.map((product) => ({
    id: product.id,
    label: `${product.brand.name} — ${product.name}`,
  }));

  const filterQuery = (pageNumber: number) => {
    const query = new URLSearchParams();
    if (brandId) query.set("brand", brandId);
    if (productId) query.set("produk", productId);
    if (depthFilter) query.set("depth", String(depthFilter));
    if (undertoneFilter) query.set("undertone", undertoneFilter);
    query.set("page", String(pageNumber));
    return `/admin/shade?${query.toString()}`;
  };

  const editQuery = (() => {
    const query = new URLSearchParams();
    if (brandId) query.set("brand", brandId);
    if (productId) query.set("produk", productId);
    if (depthFilter) query.set("depth", String(depthFilter));
    if (undertoneFilter) query.set("undertone", undertoneFilter);
    if (currentPage > 1) query.set("page", String(currentPage));
    return query.toString();
  })();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          Katalog Admin
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Shade
        </h1>
        <p className="text-sm text-neutral-600">
          Kelola shade per produk. Nilai CIELAB dihitung otomatis dari hex.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
        <section className="rounded-xl border border-neutral-200 p-4">
          <h2 className="mb-3 text-sm font-semibold text-neutral-900">
            {editingShade ? "Edit Shade" : "Tambah Shade"}
          </h2>
          {products.length === 0 ? (
            <p className="text-sm text-neutral-500">
              Belum ada produk.{" "}
              <Link href="/admin/produk" className="font-medium text-neutral-900 underline">
                Tambahkan produk
              </Link>{" "}
              terlebih dahulu.
            </p>
          ) : (
            <ShadeForm
              key={editingShade?.id ?? "new"}
              products={productOptions}
              initial={
                editingShade
                  ? {
                      ...editingShade,
                      undertone: editingShade.undertone,
                    }
                  : undefined
              }
            />
          )}
        </section>

        <section className="min-w-0 space-y-4 rounded-xl border border-neutral-200 p-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-sm font-semibold text-neutral-900">
              Daftar Shade ({total})
            </h2>
          </div>

          <form
            method="get"
            className="grid grid-cols-2 gap-2 rounded-lg bg-neutral-50 p-3 sm:grid-cols-6"
          >
            <label className="flex flex-col gap-1 text-[11px] text-neutral-500">
              Brand
              <select
                name="brand"
                defaultValue={brandId}
                className="rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-900"
              >
                <option value="">Semua</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-[11px] text-neutral-500">
              Produk
              <select
                name="produk"
                defaultValue={productId}
                className="rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-900"
              >
                <option value="">Semua</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.brand.name} — {product.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-[11px] text-neutral-500">
              Depth
              <select
                name="depth"
                defaultValue={depthFilter ? String(depthFilter) : ""}
                className="rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-900"
              >
                <option value="">Semua</option>
                {Array.from({ length: 10 }, (_, index) => index + 1).map((depth) => (
                  <option key={depth} value={String(depth)}>
                    {depth}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-[11px] text-neutral-500">
              Undertone
              <select
                name="undertone"
                defaultValue={undertoneFilter ?? ""}
                className="rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-900"
              >
                <option value="">Semua</option>
                {UNDERTONES.map((undertone) => (
                  <option key={undertone} value={undertone}>
                    {UNDERTONE_LABELS[undertone]}
                  </option>
                ))}
              </select>
            </label>

            <div className="col-span-2 flex items-end gap-2">
              <button
                type="submit"
                className="rounded-full bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-700"
              >
                Filter
              </button>
              <Link
                href="/admin/shade"
                className="text-xs text-neutral-500 underline hover:text-neutral-900"
              >
                Reset
              </Link>
            </div>
          </form>

          {shades.length === 0 ? (
            <p className="text-sm text-neutral-500">
              Belum ada shade untuk filter ini.
            </p>
          ) : (
            <ul className="divide-y divide-neutral-200">
              {shades.map((shade) => (
                <li
                  key={shade.id}
                  className="flex flex-col gap-3 py-3 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className="mt-0.5 inline-block h-10 w-14 shrink-0 rounded border border-neutral-300"
                      style={{ backgroundColor: shade.hex }}
                      aria-label={`Swatch ${shade.name} (${shade.code})`}
                    />
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-semibold text-neutral-900">
                        {shade.code} — {shade.name}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {shade.product.brand.name} · {shade.product.name}
                      </p>
                      <p className="text-xs text-neutral-600">
                        Hex {shade.hex} · Undertone{" "}
                        {UNDERTONE_LABELS[shade.undertone] ?? shade.undertone} ·
                        Depth {shade.depth}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-start gap-2">
                    <Link
                      href={`/admin/shade?edit=${shade.id}${editQuery ? `&${editQuery}` : ""}`}
                      className="rounded-full border border-neutral-300 px-3 py-1 text-xs font-medium hover:border-neutral-900"
                    >
                      Edit
                    </Link>
                    <DeleteButton
                      action={deleteShadeAction}
                      id={shade.id}
                      confirmMessage={`Hapus shade "${shade.code} — ${shade.name}"?`}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}

          {totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-3 text-xs text-neutral-600">
              <span>
                Halaman {currentPage} dari {totalPages}
              </span>
              <div className="flex items-center gap-2">
                {currentPage > 1 ? (
                  <Link
                    href={filterQuery(currentPage - 1)}
                    className="rounded-full border border-neutral-300 px-3 py-1 font-medium hover:border-neutral-900"
                  >
                    Sebelumnya
                  </Link>
                ) : null}
                {currentPage < totalPages ? (
                  <Link
                    href={filterQuery(currentPage + 1)}
                    className="rounded-full border border-neutral-300 px-3 py-1 font-medium hover:border-neutral-900"
                  >
                    Berikutnya
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
