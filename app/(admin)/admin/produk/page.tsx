import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ProductForm } from "@/components/admin/product-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteProductAction } from "./actions";

const CATEGORY_LABELS: Record<string, string> = {
  FOUNDATION: "Foundation",
  CONCEALER: "Concealer",
};

const FINISH_LABELS: Record<string, string> = {
  MATTE: "Matte",
  NATURAL: "Natural",
  DEWY: "Dewy",
};

export default async function AdminProdukPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string; edit?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const params = await searchParams;
  const brandFilter = typeof params.brand === "string" ? params.brand : "";
  const editId = typeof params.edit === "string" ? params.edit : "";

  const [brands, products, editingProduct] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.product.findMany({
      where: brandFilter ? { brandId: brandFilter } : undefined,
      include: {
        brand: { select: { name: true } },
        _count: { select: { shades: true } },
      },
      orderBy: { name: "asc" },
    }),
    editId
      ? prisma.product.findUnique({
          where: { id: editId },
          select: {
            id: true,
            brandId: true,
            name: true,
            category: true,
            price: true,
            finish: true,
            skinTypes: true,
          },
        })
      : Promise.resolve(null),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          Katalog Admin
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Produk
        </h1>
        <p className="text-sm text-neutral-600">
          Kelola produk foundation dan concealer beserta atributnya.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
        <section className="rounded-xl border border-neutral-200 p-4">
          <h2 className="mb-3 text-sm font-semibold text-neutral-900">
            {editingProduct ? "Edit Produk" : "Tambah Produk"}
          </h2>
          {brands.length === 0 ? (
            <p className="text-sm text-neutral-500">
              Belum ada brand.{" "}
              <Link href="/admin/brand" className="font-medium text-neutral-900 underline">
                Tambahkan brand
              </Link>{" "}
              terlebih dahulu.
            </p>
          ) : (
            <ProductForm
              key={editingProduct?.id ?? "new"}
              brands={brands}
              initial={
                editingProduct
                  ? {
                      ...editingProduct,
                      skinTypes: editingProduct.skinTypes.map(String),
                    }
                  : undefined
              }
            />
          )}
        </section>

        <section className="min-w-0 space-y-4 rounded-xl border border-neutral-200 p-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-sm font-semibold text-neutral-900">
              Daftar Produk ({products.length})
            </h2>

            <form method="get" className="flex flex-wrap items-end gap-2">
              <div className="space-y-1">
                <label htmlFor="filter-brand" className="text-xs text-neutral-500">
                  Filter brand
                </label>
                <select
                  id="filter-brand"
                  name="brand"
                  defaultValue={brandFilter}
                  className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-neutral-900"
                >
                  <option value="">Semua brand</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="rounded-full bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-700"
              >
                Terapkan
              </button>
              {brandFilter ? (
                <Link
                  href="/admin/produk"
                  className="text-xs text-neutral-500 underline hover:text-neutral-900"
                >
                  Reset
                </Link>
              ) : null}
            </form>
          </div>

          {products.length === 0 ? (
            <p className="text-sm text-neutral-500">
              Belum ada produk untuk filter ini.
            </p>
          ) : (
            <ul className="divide-y divide-neutral-200">
              {products.map((product) => (
                <li
                  key={product.id}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold text-neutral-900">
                      {product.name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {product.brand.name} · {CATEGORY_LABELS[product.category] ?? product.category}
                    </p>
                    <p className="text-xs text-neutral-600">
                      IDR {product.price.toLocaleString("id-ID")} ·{" "}
                      {FINISH_LABELS[product.finish] ?? product.finish} ·{" "}
                      {product._count.shades} shade
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      Jenis kulit: {product.skinTypes.join(", ")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-start gap-2">
                    <Link
                      href={`/admin/produk?edit=${product.id}${brandFilter ? `&brand=${brandFilter}` : ""}`}
                      className="rounded-full border border-neutral-300 px-3 py-1 text-xs font-medium hover:border-neutral-900"
                    >
                      Edit
                    </Link>
                    <DeleteButton
                      action={deleteProductAction}
                      id={product.id}
                      confirmMessage={`Hapus produk "${product.name}"?`}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
