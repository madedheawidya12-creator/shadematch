import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
        ShadeMatch
      </p>
      <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
        Temukan shade yang benar-benar cocok.
      </h1>
      <p className="max-w-lg text-base leading-relaxed text-neutral-600">
        Jawab lima pertanyaan singkat tentang kulit Anda, lalu lihat lima shade
        foundation dan concealer teratas beserta alasan kecocokannya. Semua data
        di aplikasi ini dummy untuk keperluan pembelajaran.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/daftar"
          className="rounded-full bg-neutral-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-neutral-700"
        >
          Mulai kuis kulit
        </Link>
        <Link
          href="/login"
          className="rounded-full border border-neutral-300 px-6 py-3 text-sm font-medium transition hover:border-neutral-900"
        >
          Masuk
        </Link>
      </div>
      <footer className="mt-8 space-y-1 text-xs text-neutral-400">
        <p>
          Proyek UAS AI dalam Bisnis. Tidak berafiliasi dengan Sephora atau
          merek apa pun.
        </p>
        <p>
          <Link href="/admin/login" className="underline hover:text-neutral-700">
            Login Admin
          </Link>
        </p>
      </footer>
    </main>
  );
}
