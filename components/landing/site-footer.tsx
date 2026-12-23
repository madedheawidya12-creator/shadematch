import Link from "next/link";
import { Logo } from "@/components/brand/logo";

// Footer landing: disclaimer wajib (data dummy, tidak berafiliasi) dan
// link kecil ke login admin.
export function SiteFooter() {
  return (
    <footer className="border-t border-cream/10 bg-ink text-cream">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <Link href="/" aria-label="ShadeMatch — beranda">
            <Logo className="text-cream" />
          </Link>
          <nav className="flex flex-wrap items-center gap-5 text-sm text-cream/70">
            <Link href="/login" className="transition duration-300 hover:text-white">
              Masuk
            </Link>
            <Link href="/daftar" className="transition duration-300 hover:text-white">
              Daftar
            </Link>
            <Link
              href="/admin/login"
              className="transition duration-300 hover:text-white"
            >
              Login Admin
            </Link>
          </nav>
        </div>

        <p className="max-w-2xl text-xs leading-relaxed text-cream/70 sm:text-sm">
          Proyek studi kasus UAS AI dalam Bisnis. Seluruh data dummy. Tidak
          berafiliasi dengan Sephora atau merek mana pun.
        </p>

        <p className="text-xs text-cream/50">
          © {new Date().getFullYear()} ShadeMatch — aplikasi rekomendasi shade
          untuk keperluan pembelajaran.
        </p>
      </div>
    </footer>
  );
}
