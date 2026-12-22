import { describe, expect, test } from "vitest";
import { checkLoginRole, homeForRole } from "../auth-role";

describe("auth-role", () => {
  test("customer hanya boleh login di portal customer", () => {
    expect(checkLoginRole("CUSTOMER", "customer")).toEqual({ allowed: true });
    expect(checkLoginRole("CUSTOMER", "admin")).toEqual({
      allowed: false,
      error: "Akun ini bukan admin",
    });
  });

  test("admin hanya boleh login di portal admin", () => {
    expect(checkLoginRole("ADMIN", "admin")).toEqual({ allowed: true });
    expect(checkLoginRole("ADMIN", "customer")).toEqual({
      allowed: false,
      error: "Akun ini terdaftar sebagai admin, gunakan halaman login admin",
    });
  });

  test("homeForRole mengarah ke halaman utama masing-masing role", () => {
    expect(homeForRole("CUSTOMER")).toBe("/dashboard");
    expect(homeForRole("ADMIN")).toBe("/admin/dashboard");
  });
});
