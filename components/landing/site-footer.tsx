import Link from "next/link";
import { Logo } from "@/components/brand/logo";

// Footer landing: disclaimer wajib (data dummy, tidak berafiliasi) dan
// link kecil ke login admin.
export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Logo className="text-paper" />
          <nav className="flex items-center gap-5 text-sm text-neutral-400">
            <Link href="/login" className="transition hover:text-white">
              Masuk
            </Link>
            <Link
              href="/admin/login"
              className="transition hover:text-white"
            >
              Login Admin
            </Link>
          </nav>
        </div>

        <p className="max-w-2xl text-xs leading-relaxed text-neutral-400">
          Proyek studi kasus UAS AI dalam Bisnis. Seluruh data dummy. Tidak
          berafiliasi dengan Sephora atau merek mana pun.
        </p>

        <p className="text-xs text-neutral-500">
          © {new Date().getFullYear()} ShadeMatch — aplikasi rekomendasi shade
          untuk keperluan pembelajaran.
        </p>
      </div>
    </footer>
  );
}
