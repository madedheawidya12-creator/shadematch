// Fungsi murni untuk validasi role pada portal login terpisah.
export type Portal = "customer" | "admin";
export type Role = "CUSTOMER" | "ADMIN";

export type RoleCheckResult =
  | { allowed: true }
  | { allowed: false; error: string };

export function checkLoginRole(role: Role, portal: Portal): RoleCheckResult {
  if (portal === "customer" && role === "ADMIN") {
    return {
      allowed: false,
      error: "Akun ini terdaftar sebagai admin, gunakan halaman login admin",
    };
  }
  if (portal === "admin" && role !== "ADMIN") {
    return { allowed: false, error: "Akun ini bukan admin" };
  }
  return { allowed: true };
}

export function homeForRole(role: Role): string {
  return role === "ADMIN" ? "/admin/dashboard" : "/dashboard";
}
