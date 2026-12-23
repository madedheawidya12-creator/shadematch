import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getBrandStyle } from "@/lib/brand-style";
import { LogoutButton } from "@/components/logout-button";
import { FavoriteButton } from "@/components/favorite-button";
import { ProductBottle } from "@/components/product/product-bottle";
import { Badge } from "@/components/ui/badge";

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
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl flex-col gap-7 px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl space-y-3">
        <Badge>Area Customer</Badge>
        <h1 className="font-display text-3xl tracking-tight sm:text-4xl">
          Favorit Saya
        </h1>
        <p className="text-sm leading-relaxed text-ink-soft sm:text-base">
          Shade yang Anda simpan ke favorit.
        </p>
      </header>

      {favorites.length === 0 ? (
        <p className="text-sm text-ink-soft">
          Belum ada shade yang disimpan ke favorit.{" "}
          <Link
            href="/kuis"
            className="font-medium text-accent-deep underline underline-offset-4"
          >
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
          const brandStyle = getBrandStyle(brand.name);

          return (
            <article
              key={fav.id}
              className="flex flex-col overflow-hidden rounded-[2rem] border border-ink/10 bg-white/80 shadow-card backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:shadow-soft"
            >
              <div className="relative flex items-end justify-center gap-3 bg-gradient-to-br from-accent-soft/80 via-cream to-ivory px-4 pb-4 pt-5">
                <ProductBottle
                  hex={shade.hex}
                  category={
                    product.category === "CONCEALER"
                      ? "concealer"
                      : "foundation"
                  }
                  brandStyle={brandStyle.key}
                  floating={false}
                  className="relative z-10 h-44 w-auto"
                />
                <div className="relative z-10 flex flex-col items-center gap-1.5 pb-1">
                  <span
                    className="h-10 w-10 rounded-full border-2 border-white shadow-card"
                    style={{ backgroundColor: shade.hex }}
                    role="img"
                    aria-label={`Swatch ${shade.name} (${shade.code})`}
                  />
                  <span className="rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-ink">
                    {shade.code}
                  </span>
                  <span className="max-w-[5rem] text-center text-[10px] leading-tight text-ink-soft">
                    {shade.name}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <Badge>{brand.name}</Badge>
                <h2 className="mt-3 font-display text-2xl leading-tight tracking-tight">
                  {shade.name}
                </h2>
                <p className="mt-1 text-xs text-ink-soft">
                  {product.name} ·{" "}
                  <span className="font-medium text-ink">{shade.code}</span>
                </p>
                <p className="mt-2 text-sm font-semibold text-ink">
                  IDR {product.price.toLocaleString("id-ID")}
                </p>

                <div className="mt-auto space-y-3 pt-5">
                  <div className="flex justify-center">
                    <FavoriteButton shadeId={shade.id} initialFavorite />
                  </div>
                  <Link
                    href={`/shade/${shade.id}`}
                    className="block text-center text-xs font-medium text-ink-soft underline underline-offset-4 transition hover:text-accent-deep"
                  >
                    Lihat detail shade
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-ink-soft">
        <Link
          href="/dashboard"
          className="font-medium transition hover:text-accent-deep"
        >
          Kembali ke Menu
        </Link>
        <span className="text-ink/20">•</span>
        <Link
          href="/riwayat"
          className="font-medium transition hover:text-accent-deep"
        >
          Lihat Riwayat Rekomendasi
        </Link>
        <span className="text-ink/20">•</span>
        <Link
          href="/kuis"
          className="font-medium transition hover:text-accent-deep"
        >
          Mulai Kuis
        </Link>
        <span className="text-ink/20">•</span>
        <LogoutButton />
      </div>
    </main>
  );
}
