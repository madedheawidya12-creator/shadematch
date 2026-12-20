import Link from "next/link";
import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          ShadeMatch
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Masuk</h1>
        <p className="text-sm text-neutral-600">
          Masuk untuk melanjutkan kuis kulit dan melihat riwayat rekomendasi.
        </p>
      </div>

      <LoginForm next={next} />

      <p className="text-sm text-neutral-600">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-medium text-neutral-900 underline">
          Daftar sekarang
        </Link>
      </p>
    </main>
  );
}
