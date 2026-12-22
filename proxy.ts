import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig, type AppRole } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

// Proteksi route berbasis role dilakukan di server (bukan sekadar menyembunyikan menu).
const CUSTOMER_PREFIXES = [
  "/dashboard",
  "/kuis",
  "/hasil",
  "/favorite",
  "/riwayat",
  "/shade",
];
const CUSTOMER_LOGIN = "/login";
const ADMIN_LOGIN = "/admin/login";
const AUTH_PAGES = [CUSTOMER_LOGIN, "/daftar"];

export default auth((req) => {
  const { nextUrl } = req;
  const path = nextUrl.pathname;
  const user = req.auth?.user;
  const role = user?.role as AppRole | undefined;

  const isAdminLogin = path === ADMIN_LOGIN;
  const isAdminRoute = path.startsWith("/admin") && !isAdminLogin;
  const isCustomerRoute = CUSTOMER_PREFIXES.some((prefix) =>
    path.startsWith(prefix),
  );

  if (isAdminRoute && !user) {
    return NextResponse.redirect(new URL(ADMIN_LOGIN, nextUrl));
  }

  if (isCustomerRoute && !user) {
    return NextResponse.redirect(new URL(CUSTOMER_LOGIN, nextUrl));
  }

  // Role salah membuka rute milik role lain -> arahkan ke halaman miliknya.
  if (isAdminRoute && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  if (isCustomerRoute && role !== "CUSTOMER") {
    return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
  }

  // Pengguna yang sudah login tidak perlu melihat halaman login lagi.
  if (user && (AUTH_PAGES.includes(path) || isAdminLogin)) {
    return NextResponse.redirect(
      new URL(role === "ADMIN" ? "/admin/dashboard" : "/dashboard", nextUrl),
    );
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/kuis/:path*",
    "/hasil/:path*",
    "/favorite/:path*",
    "/riwayat/:path*",
    "/shade/:path*",
    "/login",
    "/daftar",
    "/masuk",
  ],
};
