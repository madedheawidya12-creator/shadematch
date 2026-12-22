import Link from "next/link";
import { LoginForm } from "../../login/login-form";

export default function AdminLoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 bg-neutral-950 px-6 py-16 text-white">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.25em] text-neutral-400">
          Area Admin
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Masuk Admin</h1>
        <p className="text-sm text-neutral-300">
          Khusus akun admin ShadeMatch. Customer dapat masuk melalui{" "}
          <Link
            href="/login"
            className="font-medium text-white underline hover:text-neutral-300"
          >
            halaman login customer
          </Link>
          .
        </p>
      </div>

      <div className="rounded-xl bg-white p-6 text-neutral-900">
        <LoginForm portal="admin" />
      </div>

      <p className="text-xs text-neutral-300">
        <Link href="/" className="underline hover:text-white">
          ← Kembali ke beranda
        </Link>
      </p>
    </main>
  );
}
