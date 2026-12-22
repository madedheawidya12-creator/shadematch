"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { brandSchema, brandUpdateSchema } from "@/lib/validators";
import type { AdminActionState } from "@/lib/admin-action-state";

async function isAdmin(): Promise<boolean> {
  const session = await auth();
  return session?.user?.role === "ADMIN";
}

export async function saveBrandAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  if (!(await isAdmin())) {
    return { error: "Akses ditolak. Hanya admin yang dapat mengubah data." };
  }

  const rawId = formData.get("id");
  const id = typeof rawId === "string" && rawId.length > 0 ? rawId : null;
  const input = { name: formData.get("name"), ...(id ? { id } : {}) };
  const parsed = id
    ? brandUpdateSchema.safeParse(input)
    : brandSchema.safeParse(input);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const { name } = parsed.data;

  try {
    const duplicate = await prisma.brand.findFirst({
      where: {
        name,
        ...(id ? { NOT: { id } } : {}),
      },
      select: { id: true },
    });
    if (duplicate) {
      return { error: "Nama brand sudah digunakan." };
    }

    if (id) {
      const existing = await prisma.brand.findUnique({ where: { id } });
      if (!existing) return { error: "Brand tidak ditemukan." };
      await prisma.brand.update({ where: { id }, data: { name } });
    } else {
      await prisma.brand.create({ data: { name } });
    }
  } catch {
    return { error: "Gagal menyimpan brand. Silakan coba lagi." };
  }

  revalidatePath("/admin/brand");
  revalidatePath("/admin/produk");
  return {
    success: id ? "Brand berhasil diperbarui." : "Brand berhasil ditambahkan.",
  };
}

export async function deleteBrandAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  if (!(await isAdmin())) {
    return { error: "Akses ditolak. Hanya admin yang dapat mengubah data." };
  }

  const id = formData.get("id");
  if (typeof id !== "string" || id.length === 0) {
    return { error: "ID brand tidak valid." };
  }

  try {
    const productCount = await prisma.product.count({ where: { brandId: id } });
    if (productCount > 0) {
      return {
        error: `Brand tidak dapat dihapus karena masih memiliki ${productCount} produk.`,
      };
    }

    await prisma.brand.delete({ where: { id } });
  } catch {
    return { error: "Gagal menghapus brand." };
  }

  revalidatePath("/admin/brand");
  revalidatePath("/admin/produk");
  return { success: "Brand berhasil dihapus." };
}
