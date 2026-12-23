import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { CustomerNav } from "@/components/customer/customer-nav";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/dashboard" aria-label="ShadeMatch — dashboard">
            <Logo />
          </Link>
          <CustomerNav />
        </div>
      </header>
      {children}
    </div>
  );
}
