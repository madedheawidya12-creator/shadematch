import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { LogoutButton } from "@/components/logout-button";

const MENU_ITEMS = [
  {
    href: "/kuis",
    title: "Mulai Kuis",
    description: "Jawab 5 pertanyaan singkat untuk menemukan shade yang cocok.",
  },
  {
    href: "/riwayat",
    title: "Riwayat Rekomendasi",
    description: "Lihat kembali hasil rekomendasi dan feedback sebelumnya.",
  },
  {
    href: "/favorite",
    title: "Favorit",
    description: "Daftar shade yang sudah Anda simpan.",
  },
];

export default async function CustomerDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const latestProfile = await prisma.skinProfile.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });

  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-2xl flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent-deep">
          Ruang Customer
        </p>
        <h1 className="font-display text-3xl tracking-tight">
          Halo, {session.user.name}.
        </h1>
        <p className="text-sm text-neutral-600">
          Pilih menu di bawah ini untuk mulai mencari shade foundation atau
          concealer yang cocok untuk Anda.
        </p>
      </div>

      <nav className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {MENU_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col gap-2 rounded-xl border border-neutral-200 p-5 transition hover:border-neutral-900"
          >
            <span className="text-base font-semibold text-neutral-900">
              {item.title}
            </span>
            <span className="text-xs text-neutral-500">{item.description}</span>
          </Link>
        ))}
      </nav>

      <div>
        {latestProfile ? (
          <Link
            href={`/hasil/${latestProfile.id}`}
            className="inline-flex rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-700"
          >
            Lihat hasil terakhir
          </Link>
        ) : (
          <p className="text-xs text-neutral-500">
            Belum ada hasil kuis. Mulai kuis untuk melihat rekomendasi terakhir
            Anda di sini.
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <LogoutButton />
      </div>
    </main>
  );
}
