import type { NextAuthConfig } from "next-auth";

export type AppRole = "CUSTOMER" | "ADMIN";

// Konfigurasi ini sengaja bebas dari Prisma/bcrypt agar aman diimpor middleware.
// Provider Credentials yang menyentuh database ada di lib/auth.ts.
export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id ?? token.sub ?? "";
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      // Token JWT bertipe longgar; validasi bentuknya sebelum masuk ke session.
      session.user.id = typeof token.id === "string" ? token.id : (token.sub ?? "");
      session.user.role = token.role === "ADMIN" ? "ADMIN" : "CUSTOMER";
      return session;
    },
  },
} satisfies NextAuthConfig;
