"use server";

import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import { signIn, signOut } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { loginSchema, registerSchema } from "@/lib/validators";

export type AuthActionState = {
  error?: string;
} | undefined;

const HOME_BY_ROLE = "/setelah-masuk";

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

  // Hanya izinkan tujuan relatif di dalam aplikasi (cegah open redirect).
  const next = formData.get("next");
  const redirectTo =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
      ? next
      : HOME_BY_ROLE;

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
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
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Akun dibuat, tetapi gagal masuk otomatis. Silakan masuk manual." };
    }
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
