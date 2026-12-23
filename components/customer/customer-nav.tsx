"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Navigasi area customer (visual): pill aktif mengikuti pathname.
const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/kuis", label: "Kuis" },
  { href: "/riwayat", label: "Riwayat" },
  { href: "/favorite", label: "Favorit" },
];

export function CustomerNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi customer"
      className="flex flex-wrap items-center gap-1"
    >
      {NAV_ITEMS.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition duration-300 ${
              active
                ? "bg-ink text-cream shadow-card"
                : "text-ink-soft hover:bg-white/70 hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
