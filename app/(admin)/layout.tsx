import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";
import { AdminNav } from "@/components/admin/admin-nav";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <header className="border-b border-neutral-200">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/admin/dashboard" className="text-sm font-semibold tracking-tight">
              ShadeMatch Admin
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
