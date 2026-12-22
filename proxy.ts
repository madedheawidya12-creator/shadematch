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
const AUTH_PAGES = ["/masuk", "/daftar"];

export default auth((req) => {
  const { nextUrl } = req;
  const path = nextUrl.pathname;
  const user = req.auth?.user;
  const role = user?.role as AppRole | undefined;

  const isAdminRoute = path.startsWith("/admin");
  const isCustomerRoute = CUSTOMER_PREFIXES.some((prefix) =>
    path.startsWith(prefix),
  );

  if ((isAdminRoute || isCustomerRoute) && !user) {
    const loginUrl = new URL("/masuk", nextUrl);
    loginUrl.searchParams.set("next", path);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminRoute && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  if (AUTH_PAGES.includes(path) && user) {
    return NextResponse.redirect(
      new URL(role === "ADMIN" ? "/admin" : "/dashboard", nextUrl),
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
    "/masuk",
    "/daftar",
  ],
};
