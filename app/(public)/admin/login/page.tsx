import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { GradientMesh } from "@/components/ui/gradient-mesh";
import { LoginForm } from "../../login/login-form";

export default function AdminLoginPage() {
  return (
    <main className="relative isolate flex min-h-screen w-full flex-col items-center justify-center gap-6 overflow-hidden bg-cream px-5 py-12">
      <GradientMesh />

      <Link href="/" aria-label="ShadeMatch — beranda" className="relative z-10">
        <Logo iconSize={36} />
      </Link>

      <Card className="relative z-10 w-full max-w-md p-6 sm:p-8">
        <div className="space-y-3">
          <Badge tone="dark">Area Admin</Badge>
          <h1 className="font-display text-3xl tracking-tight">
            Masuk Admin
          </h1>
          <p className="text-sm leading-relaxed text-ink-soft">
            Khusus akun admin ShadeMatch. Customer dapat masuk melalui{" "}
            <Link
              href="/login"
              className="font-medium text-accent-deep underline underline-offset-4 transition hover:text-ink"
            >
              halaman login customer
            </Link>
            .
          </p>
        </div>

        <div className="mt-6">
          <LoginForm portal="admin" />
        </div>

        <p className="mt-6 border-t border-ink/10 pt-5 text-xs text-ink-soft">
          <Link
            href="/"
            className="font-medium text-ink underline underline-offset-4 transition hover:text-accent-deep"
          >
            ← Kembali ke beranda
          </Link>
        </p>
      </Card>
    </main>
  );
}
