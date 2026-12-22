import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BrandForm } from "@/components/admin/brand-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteBrandAction } from "./actions";

export default async function AdminBrandPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const params = await searchParams;
  const editId = typeof params.edit === "string" ? params.edit : undefined;

  const brands = await prisma.brand.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });

  const editingBrand = editId
    ? brands.find((brand) => brand.id === editId) ?? null
    : null;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          Katalog Admin
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Brand
        </h1>
        <p className="text-sm text-neutral-600">
          Kelola daftar brand katalog ShadeMatch.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,340px)_1fr]">
        <section className="rounded-xl border border-neutral-200 p-4">
          <h2 className="mb-3 text-sm font-semibold text-neutral-900">
            {editingBrand ? "Edit Brand" : "Tambah Brand"}
          </h2>
          <BrandForm
            key={editingBrand?.id ?? "new"}
            initial={
              editingBrand
                ? { id: editingBrand.id, name: editingBrand.name }
                : undefined
            }
          />
        </section>

        <section className="min-w-0 rounded-xl border border-neutral-200 p-4">
          <h2 className="mb-3 text-sm font-semibold text-neutral-900">
            Daftar Brand ({brands.length})
          </h2>

          {brands.length === 0 ? (
            <p className="text-sm text-neutral-500">
              Belum ada brand. Tambahkan brand pertama di form samping.
            </p>
          ) : (
            <ul className="divide-y divide-neutral-200">
              {brands.map((brand) => (
                <li
                  key={brand.id}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">
                      {brand.name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {brand._count.products} produk
                    </p>
                  </div>
                  <div className="flex flex-wrap items-start gap-2">
                    <Link
                      href={`/admin/brand?edit=${brand.id}`}
                      className="rounded-full border border-neutral-300 px-3 py-1 text-xs font-medium hover:border-neutral-900"
                    >
                      Edit
                    </Link>
                    <DeleteButton
                      action={deleteBrandAction}
                      id={brand.id}
                      confirmMessage={`Hapus brand "${brand.name}"?`}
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
