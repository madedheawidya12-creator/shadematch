import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { LogoutButton } from "@/components/logout-button";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GradientMesh } from "@/components/ui/gradient-mesh";

const SHORTCUTS = [
  {
    key: "riwayat",
    href: "/riwayat",
    title: "Riwayat Rekomendasi",
    description: "Lihat kembali hasil rekomendasi dan feedback sebelumnya.",
  },
  {
    key: "favorite",
    href: "/favorite",
    title: "Favorit",
    description: "Daftar shade yang sudah Anda simpan.",
  },
] as const;

function ShortcutIcon({ name }: { name: string }) {
  if (name === "hasil") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z" fill="currentColor" />
      </svg>
    );
  }
  if (name === "riwayat") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M12 8v4l3 2"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0112 7.8a4.2 4.2 0 017 2.9C19 15.6 12 20 12 20z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default async function CustomerDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const latestProfile = await prisma.skinProfile.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });

  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-4xl flex-col gap-7 px-4 py-10 sm:px-6 sm:py-14">
      {/* Sapaan + CTA utama */}
      <Card className="relative isolate overflow-hidden p-6 sm:p-8">
        <GradientMesh className="-z-10" />
        <div className="relative max-w-2xl">
          <Badge>Ruang Customer</Badge>
          <h1 className="mt-4 font-display text-3xl leading-tight tracking-tight sm:text-4xl">
            Halo, {session.user.name}.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
            Temukan shade foundation atau concealer yang paling mendekati warna
            kulit Anda, lalu simpan favorit dan beri feedback untuk membantu
            evaluasi rekomendasi.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ButtonLink
              href="/kuis"
              className="px-7 py-3.5 text-base"
            >
              {latestProfile ? "Ulangi Kuis Kulit" : "Mulai Kuis Kulit"}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3 8h10M9 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </ButtonLink>
            {latestProfile ? (
              <ButtonLink
                href={`/hasil/${latestProfile.id}`}
                variant="secondary"
                className="px-6 py-3.5"
              >
                Lihat Hasil Terakhir
              </ButtonLink>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Kartu profil terakhir */}
      <section aria-labelledby="profil-terakhir-heading">
        <h2
          id="profil-terakhir-heading"
          className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-deep"
        >
          Profil Terakhir
        </h2>

        {latestProfile ? (
          <article className="anim-fade-up relative mt-3 overflow-hidden rounded-[2rem] border border-accent/30 bg-gradient-to-br from-accent-soft/70 via-white/80 to-cream p-5 shadow-soft sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full bg-gradient-to-br from-peach/60 to-blush/30 blur-2xl"
            />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-cream text-accent-deep shadow-card">
                  <ShortcutIcon name="hasil" />
                </span>
                <div>
                  <p className="font-display text-2xl leading-tight tracking-tight">
                    Hasil kuis terakhir tersimpan
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                    Rekomendasi top-5 beserta skor dan alasan kecocokannya masih
                    bisa Anda buka kapan saja.
                  </p>
                </div>
              </div>
              <Link
                href={`/hasil/${latestProfile.id}`}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream shadow-card transition duration-300 hover:-translate-y-0.5 hover:bg-ink/90 hover:shadow-glow"
              >
                Buka Hasil
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </div>
          </article>
        ) : (
          <div className="anim-fade-up mt-3 flex flex-col items-start gap-3 rounded-[2rem] border border-dashed border-ink/20 bg-white/60 p-6 sm:flex-row sm:items-center sm:gap-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-ivory text-accent-deep">
              <ShortcutIcon name="hasil" />
            </span>
            <div>
              <p className="font-display text-xl leading-tight tracking-tight">
                Belum ada hasil kuis
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                Tidak apa-apa, mulai dari awal yuk. Jawab lima pertanyaan
                singkat dan rekomendasi shade pertama Anda akan muncul di sini.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Pintasan */}
      <section aria-labelledby="pintasan-heading">
        <h2
          id="pintasan-heading"
          className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-deep"
        >
          Pintasan
        </h2>
        <nav className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href={latestProfile ? `/hasil/${latestProfile.id}` : "/kuis"}
            className="anim-fade-up group flex flex-col gap-2 rounded-[1.75rem] border border-ink/10 bg-white/80 p-5 shadow-card backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-soft"
            style={{ animationDelay: "0ms" }}
          >
            <span className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent-deep transition duration-300 group-hover:scale-105">
                <ShortcutIcon name="hasil" />
              </span>
              {latestProfile ? null : (
                <span className="rounded-full border border-ink/10 bg-cream px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-soft">
                  Kosong
                </span>
              )}
            </span>
            <span className="mt-1 font-display text-xl leading-tight tracking-tight">
              Hasil Terakhir
            </span>
            <span className="text-xs leading-relaxed text-ink-soft">
              {latestProfile
                ? "Buka kembali rekomendasi top-5 terakhir Anda."
                : "Belum ada hasil. Mulai kuis pertama Anda untuk melihat rekomendasi di sini."}
            </span>
          </Link>

          {SHORTCUTS.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className="anim-fade-up group flex flex-col gap-2 rounded-[1.75rem] border border-ink/10 bg-white/80 p-5 shadow-card backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-soft"
              style={{ animationDelay: `${(index + 1) * 80}ms` }}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent-deep transition duration-300 group-hover:scale-105">
                <ShortcutIcon name={item.key} />
              </span>
              <span className="mt-1 font-display text-xl leading-tight tracking-tight">
                {item.title}
              </span>
              <span className="text-xs leading-relaxed text-ink-soft">
                {item.description}
              </span>
            </Link>
          ))}
        </nav>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5 text-sm text-ink-soft">
        <span className="text-xs">Masuk sebagai {session.user.name}</span>
        <LogoutButton />
      </div>
    </main>
  );
}
