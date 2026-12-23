import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Card } from "@/components/ui/card";
import { GradientMesh } from "@/components/ui/gradient-mesh";
import { LoginForm } from "./login-form";

export default function CustomerLoginPage() {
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
          <h1 className="font-display text-3xl tracking-tight">Masuk</h1>
          <p className="text-sm leading-relaxed text-ink-soft">
            Masuk untuk melanjutkan kuis kulit dan melihat riwayat rekomendasi.
          </p>
        </div>

        <div className="mt-6">
          <LoginForm portal="customer" />
        </div>

        <div className="mt-6 space-y-2 border-t border-ink/10 pt-5">
          <p className="text-sm text-ink-soft">
            Belum punya akun?{" "}
            <Link
              href="/daftar"
              className="font-medium text-accent-deep underline underline-offset-4 transition hover:text-ink"
            >
              Daftar sekarang
            </Link>
          </p>
          <p className="text-xs text-ink-soft">
            <Link
              href="/admin/login"
              className="font-medium text-ink underline underline-offset-4 transition hover:text-accent-deep"
            >
              Login Admin
            </Link>
          </p>
        </div>
      </Card>
    </main>
  );
}
