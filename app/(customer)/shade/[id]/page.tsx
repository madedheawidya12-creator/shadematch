import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getBrandStyle } from "@/lib/brand-style";
import { FavoriteButton } from "@/components/favorite-button";
import { ProductBottle } from "@/components/product/product-bottle";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const FINISH_LABELS: Record<string, string> = {
  MATTE: "Matte",
  NATURAL: "Natural",
  DEWY: "Dewy",
};

const UNDERTONE_LABELS: Record<string, string> = {
  WARM: "Warm",
  COOL: "Cool",
  NEUTRAL: "Neutral",
  OLIVE: "Olive",
};

export default async function ShadeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id } = await params;
  const shade = await prisma.shade.findUnique({
    where: { id },
    include: { product: { include: { brand: true } } },
  });

  if (!shade) notFound();

  const favorite = await prisma.favorite.findFirst({
    where: { userId: session.user.id, shadeId: shade.id },
    select: { id: true },
  });

  const product = shade.product;
  const brand = product.brand;
  const brandStyle = getBrandStyle(brand.name);

  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-4xl flex-col gap-6 px-4 py-10 sm:px-6 sm:py-14">
      <div>
        <Link
          href="/favorite"
          className="text-xs font-medium text-ink-soft transition hover:text-accent-deep"
        >
          ← Kembali ke Favorit
        </Link>
      </div>

      <header className="space-y-2">
        <Badge>{brand.name}</Badge>
        <h1 className="font-display text-3xl tracking-tight sm:text-4xl">
          {shade.name}
        </h1>
        <p className="text-sm text-ink-soft">
          {product.name} · Kode {shade.code}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        {/* Panel ilustrasi produk + swatch berkode */}
        <div className="relative flex flex-col items-center justify-center gap-4 overflow-hidden rounded-[2rem] border border-ink/10 bg-gradient-to-br from-accent-soft/80 via-cream to-ivory p-6 shadow-soft">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full bg-gradient-to-br from-peach/60 to-blush/30 blur-3xl"
          />
          <ProductBottle
            hex={shade.hex}
            category={
              product.category === "CONCEALER" ? "concealer" : "foundation"
            }
            brandStyle={brandStyle.key}
            className="relative z-10 h-64 w-auto sm:h-72"
          />
          <div className="relative z-10 flex items-center gap-3 rounded-2xl border border-ink/10 bg-white/85 px-3.5 py-2.5 shadow-card backdrop-blur-sm">
            <span
              className="h-11 w-11 shrink-0 rounded-full border-2 border-white shadow-card"
              style={{ backgroundColor: shade.hex }}
              role="img"
              aria-label={`Swatch ${shade.name} (${shade.code})`}
            />
            <span className="flex flex-col leading-tight">
              <span className="text-xs font-medium text-ink">
                {shade.code} · {shade.name}
              </span>
              <span className="text-[10px] text-ink-soft">
                Depth {shade.depth} ·{" "}
                {UNDERTONE_LABELS[shade.undertone] ?? shade.undertone} ·{" "}
                {shade.hex}
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <Card className="p-5 sm:p-6">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-deep">
              Informasi Shade
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3.5 text-sm">
              <div>
                <dt className="text-xs text-ink-soft">Brand</dt>
                <dd className="mt-0.5 font-medium text-ink">{brand.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">Produk</dt>
                <dd className="mt-0.5 font-medium text-ink">{product.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">Kategori</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {product.category === "FOUNDATION"
                    ? "Foundation"
                    : "Concealer"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">Harga</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  IDR {product.price.toLocaleString("id-ID")}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">Finish</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {FINISH_LABELS[product.finish] ?? product.finish}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">
                  Cocok untuk jenis kulit
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {product.skinTypes.join(", ")}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">Undertone</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {UNDERTONE_LABELS[shade.undertone] ?? shade.undertone}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">Depth</dt>
                <dd className="mt-0.5 font-medium text-ink">{shade.depth}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">Kode</dt>
                <dd className="mt-0.5 font-medium text-ink">{shade.code}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">Hex</dt>
                <dd className="mt-0.5 font-medium text-ink">{shade.hex}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-ink-soft">Nilai CIELAB</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  L* {shade.labL} · a* {shade.labA} · b* {shade.labB}
                </dd>
              </div>
            </dl>
          </Card>

          <div className="flex justify-center sm:justify-start">
            <FavoriteButton
              shadeId={shade.id}
              initialFavorite={Boolean(favorite)}
            />
          </div>
        </div>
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
          Riwayat Rekomendasi
        </Link>
      </div>
    </main>
  );
}
