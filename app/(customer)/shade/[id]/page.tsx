import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { FavoriteButton } from "@/components/favorite-button";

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

  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-2xl flex-col gap-6 px-4 py-12 sm:px-6 sm:py-16">
      <div>
        <Link
          href="/favorite"
          className="text-xs font-medium text-neutral-500 hover:text-neutral-900"
        >
          â† Kembali ke Favorit
        </Link>
      </div>

      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          {brand.name}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          {shade.name}
        </h1>
        <p className="text-sm text-neutral-600">
          {product.name} Â· Kode {shade.code}
        </p>
      </header>

      <div
        className="h-48 w-full rounded-xl border border-neutral-200 sm:h-64"
        style={{ backgroundColor: shade.hex }}
        aria-label={`Swatch ${shade.name} (${shade.code})`}
      />

      <section className="rounded-xl border border-neutral-200 p-4">
        <h2 className="text-sm font-semibold text-neutral-900">
          Informasi Shade
        </h2>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt className="text-xs text-neutral-500">Brand</dt>
            <dd className="font-medium text-neutral-900">{brand.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Produk</dt>
            <dd className="font-medium text-neutral-900">{product.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Kategori</dt>
            <dd className="font-medium text-neutral-900">
              {product.category === "FOUNDATION" ? "Foundation" : "Concealer"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Harga</dt>
            <dd className="font-medium text-neutral-900">
              IDR {product.price.toLocaleString("id-ID")}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Finish</dt>
            <dd className="font-medium text-neutral-900">
              {FINISH_LABELS[product.finish] ?? product.finish}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Cocok untuk jenis kulit</dt>
            <dd className="font-medium text-neutral-900">
              {product.skinTypes.join(", ")}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Undertone</dt>
            <dd className="font-medium text-neutral-900">
              {UNDERTONE_LABELS[shade.undertone] ?? shade.undertone}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Depth</dt>
            <dd className="font-medium text-neutral-900">{shade.depth}</dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Kode</dt>
            <dd className="font-medium text-neutral-900">{shade.code}</dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Hex</dt>
            <dd className="font-medium text-neutral-900">{shade.hex}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs text-neutral-500">Nilai CIELAB</dt>
            <dd className="font-medium text-neutral-900">
              L* {shade.labL} Â· a* {shade.labA} Â· b* {shade.labB}
            </dd>
          </div>
        </dl>
      </section>

      <div className="flex justify-center">
        <FavoriteButton shadeId={shade.id} initialFavorite={Boolean(favorite)} />
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-500">
        <Link href="/dashboard" className="font-medium hover:text-neutral-900">
          Kembali ke Menu
        </Link>
        <span className="text-neutral-300">â€¢</span>
        <Link href="/riwayat" className="font-medium hover:text-neutral-900">
          Riwayat Rekomendasi
        </Link>
      </div>
    </main>
  );
}
