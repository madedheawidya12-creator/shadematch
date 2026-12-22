import Link from "next/link";
import { RegisterForm } from "./register-form";

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          ShadeMatch
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Daftar</h1>
        <p className="text-sm text-neutral-600">
          Buat akun agar profil kulit dan riwayat rekomendasi Anda tersimpan.
        </p>
      </div>

      <RegisterForm />

      <p className="text-sm text-neutral-600">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-medium text-neutral-900 underline">
          Masuk
        </Link>
      </p>
    </main>
  );
}
