import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Card } from "@/components/ui/card";
import { GradientMesh } from "@/components/ui/gradient-mesh";
import { RegisterForm } from "./register-form";

export default function RegisterPage() {
  return (
    <main className="relative isolate flex min-h-screen w-full flex-col items-center justify-center gap-6 overflow-hidden bg-cream px-5 py-12">
      <GradientMesh />

      <Link href="/" aria-label="ShadeMatch — beranda" className="relative z-10">
        <Logo iconSize={36} />
      </Link>

      <Card className="relative z-10 w-full max-w-md p-6 sm:p-8">
        <div className="space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent-deep">
            Ruang Customer
          </p>
          <h1 className="font-display text-3xl tracking-tight">Daftar</h1>
          <p className="text-sm leading-relaxed text-ink-soft">
            Buat akun agar profil kulit dan riwayat rekomendasi Anda tersimpan.
          </p>
        </div>

        <div className="mt-6">
          <RegisterForm />
        </div>

        <p className="mt-6 border-t border-ink/10 pt-5 text-sm text-ink-soft">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="font-medium text-accent-deep underline underline-offset-4 transition hover:text-ink"
          >
            Masuk
          </Link>
        </p>
      </Card>
    </main>
  );
}
