import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { LogoutButton } from "@/components/logout-button";
import { FavoriteButton } from "@/components/favorite-button";

export default async function FavoritePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const favorites = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    include: {
      shade: { include: { product: { include: { brand: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-5xl flex-col gap-6 px-4 py-12 sm:px-6 sm:py-16">
      <header className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          Area Customer
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Favorit Saya</h1>
        <p className="text-sm text-neutral-600">
          Shade yang Anda simpan ke favorit.
        </p>
      </header>

      {favorites.length === 0 ? (
        <p className="text-sm text-neutral-600">
          Belum ada shade yang disimpan ke favorit.{" "}
          <Link href="/kuis" className="font-medium text-neutral-900 underline">
            Mulai kuis
          </Link>{" "}
          dan simpan shade favorit Anda.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {favorites.map((fav) => {
          const shade = fav.shade;
          const product = shade.product;
          const brand = product.brand;

          return (
            <article
              key={fav.id}
              className="flex flex-col rounded-xl border border-neutral-200 p-4 transition hover:shadow-lg"
            >
              <div
                className="h-28 w-full rounded-lg border border-neutral-200"
                style={{ backgroundColor: shade.hex }}
                aria-label={`Swatch ${shade.name} (${shade.code})`}
              />

              <div className="mt-3 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                  {brand.name}
                </p>
                <p className="text-xs text-neutral-600">{product.name}</p>
                <p className="text-sm font-semibold text-neutral-900">
                  {shade.code} â€” {shade.name}
                </p>
                <p className="text-sm font-bold text-neutral-900">
                  IDR {product.price.toLocaleString("id-ID")}
                </p>
              </div>

              <div className="mt-3 flex justify-center">
                <FavoriteButton shadeId={shade.id} initialFavorite />
              </div>

              <Link
                href={`/shade/${shade.id}`}
                className="mt-3 text-center text-xs font-medium text-neutral-700 underline hover:text-neutral-900"
              >
                Lihat detail shade
              </Link>
            </article>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-neutral-500">
        <Link href="/dashboard" className="font-medium hover:text-neutral-900">
          Kembali ke Menu
        </Link>
        <span className="text-neutral-300">â€¢</span>
        <Link href="/riwayat" className="font-medium hover:text-neutral-900">
          Lihat Riwayat Rekomendasi
        </Link>
        <span className="text-neutral-300">â€¢</span>
        <Link href="/kuis" className="font-medium hover:text-neutral-900">
          Mulai Kuis
        </Link>
        <span className="text-neutral-300">â€¢</span>
        <LogoutButton />
      </div>
    </main>
  );
}
