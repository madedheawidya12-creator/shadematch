import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/brand/logo";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="border-b border-ink/10 bg-cream/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/dashboard"
              aria-label="ShadeMatch Admin — dashboard"
              className="flex items-center gap-2"
            >
              <Logo />
              <span className="rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-accent-deep">
                Admin
              </span>
            </Link>
            <AdminNav />
          </div>
          <LogoutButton redirectTo="/admin/login" />
        </div>
      </header>
      {children}
    </div>
  );
}
