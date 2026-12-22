"use server";

import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import { signIn, signOut } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { loginSchema, registerSchema } from "@/lib/validators";
import {
  checkLoginRole,
  homeForRole,
  type Portal,
} from "@/lib/auth-role";

export type AuthActionState = {
  error?: string;
} | undefined;

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const portal: Portal = formData.get("portal") === "admin" ? "admin" : "customer";

  // Verifikasi kredensial dan role di server sebelum membuat sesi.
  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  const passwordValid = user
    ? await bcrypt.compare(parsed.data.password, user.passwordHash)
    : false;

  if (!user || !passwordValid) {
    // Pesan generik: tidak membocorkan apakah email terdaftar.
    return { error: "Email atau password salah." };
  }

  const roleCheck = checkLoginRole(user.role, portal);
  if (!roleCheck.allowed) {
    return { error: roleCheck.error };
  }

  const redirectTo = homeForRole(user.role);

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      portal,
      redirectTo,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      // Pesan sengaja generik agar tidak membocorkan email mana yang terdaftar.
      return { error: "Email atau password salah." };
    }
    throw error; // redirect dari NextAuth harus diteruskan
  }
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Email sudah terdaftar. Silakan masuk." };
  }

  // Role selalu CUSTOMER dari registrasi publik; ADMIN hanya dibuat lewat seed.
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    await prisma.user.create({
      data: { name, email, passwordHash, role: "CUSTOMER" },
    });
  } catch {
    // Tangani balapan dua pendaftaran dengan email sama.
    return { error: "Email sudah terdaftar. Silakan masuk." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      portal: "customer",
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Akun dibuat, tetapi gagal masuk otomatis. Silakan masuk manual." };
    }
    throw error;
  }
}

export async function logoutAction(formData: FormData) {
  const requested = formData.get("redirectTo");
  const redirectTo =
    requested === "/admin/login" ? "/admin/login" : "/login";
  await signOut({ redirectTo });
}
