import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";

export default async function FavoritePage() {
  const session = await auth();
  if (!session?.user) redirect("/masuk");

  // Ambil favorite shades pengguna
  const favorites = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    include: { shade: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
        Area customer
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">
        Favorit Saya
      </h1>
      <p className="text-sm text-neutral-600">
        Shade yang Anda simpan ke favorit.
      </p>

      {favorites.length === 0
        ? (
          <p className="text-sm text-neutral-600">
            Belum ada shade yang disimpan ke favorit. Lakukan rekomendasi kuis
            terlebih dahulu dan klik tombol heart di setiap rekomendasi.
          </p>
        )
        : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {favorites.map((fav) => (
          <div
            key={fav.shade.id}
            className="border rounded-lg p-4 text-center transition-transform hover:shadow-lg"
          >
            <div
              style={{
                width: "80px",
                height: "24px",
                backgroundColor: fav.shade.hex,
                border: "1px solid #ccc",
                margin: "0 auto 8px auto",
              }}
            ></div>
            <h3 className="text-xs font-medium text-neutral-900 line-clamp-2">
              {fav.shade.name}
            </h3>
            <p className="text-xs text-neutral-500">
              {fav.shade.code}
            </p>
            <p className="text-sm font-bold text-neutral-900">
              IDR {fav.shade.product.price.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-neutral-500">
        <Link href="/dashboard" className="font-medium hover:text-neutral-900">
          Kembali ke Menu
        </Link>
        <span className="text-neutral-300">•</span>
        <Link href="/riwayat" className="font-medium hover:text-neutral-900">
          Lihat Riwayat Rekomendasi
        </Link>
        <span className="text-neutral-300">•</span>
        <Link href="/kuis" className="font-medium hover:text-neutral-900">
          Mulai Kuis
        </Link>
        <span className="text-neutral-300">•</span>
        <LogoutButton />
      </div>
    </main>
  );
}