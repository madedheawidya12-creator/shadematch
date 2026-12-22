"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { productSchema, productUpdateSchema } from "@/lib/validators";
import type { AdminActionState } from "@/lib/admin-action-state";

async function isAdmin(): Promise<boolean> {
  const session = await auth();
  return session?.user?.role === "ADMIN";
}

function revalidateProductPaths() {
  revalidatePath("/admin/produk");
  revalidatePath("/admin/brand");
  revalidatePath("/admin/shade");
}

export async function saveProductAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  if (!(await isAdmin())) {
    return { error: "Akses ditolak. Hanya admin yang dapat mengubah data." };
  }

  const rawId = formData.get("id");
  const id = typeof rawId === "string" && rawId.length > 0 ? rawId : null;

  const skinTypes = formData
    .getAll("skinTypes")
    .filter((value): value is string => typeof value === "string");

  const input = {
    brandId: formData.get("brandId"),
    name: formData.get("name"),
    category: formData.get("category"),
    price: formData.get("price"),
    finish: formData.get("finish"),
    skinTypes,
    ...(id ? { id } : {}),
  };

  const parsed = id
    ? productUpdateSchema.safeParse(input)
    : productSchema.safeParse(input);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const data = parsed.data;

  try {
    const brand = await prisma.brand.findUnique({
      where: { id: data.brandId },
      select: { id: true },
    });
    if (!brand) return { error: "Brand tidak ditemukan." };

    const duplicate = await prisma.product.findFirst({
      where: {
        brandId: data.brandId,
        name: data.name,
        ...(id ? { NOT: { id } } : {}),
      },
      select: { id: true },
    });
    if (duplicate) {
      return { error: "Produk dengan nama tersebut sudah ada di brand ini." };
    }

    const payload = {
      brandId: data.brandId,
      name: data.name,
      category: data.category,
      price: data.price,
      finish: data.finish,
      skinTypes: data.skinTypes,
    };

    if (id) {
      const existing = await prisma.product.findUnique({ where: { id } });
      if (!existing) return { error: "Produk tidak ditemukan." };
      await prisma.product.update({ where: { id }, data: payload });
    } else {
      await prisma.product.create({ data: payload });
    }
  } catch {
    return { error: "Gagal menyimpan produk. Silakan coba lagi." };
  }

  revalidateProductPaths();
  return {
    success: id ? "Produk berhasil diperbarui." : "Produk berhasil ditambahkan.",
  };
}

export async function deleteProductAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  if (!(await isAdmin())) {
    return { error: "Akses ditolak. Hanya admin yang dapat mengubah data." };
  }

  const id = formData.get("id");
  if (typeof id !== "string" || id.length === 0) {
    return { error: "ID produk tidak valid." };
  }

  try {
    const shadeCount = await prisma.shade.count({ where: { productId: id } });
    if (shadeCount > 0) {
      return {
        error: `Produk tidak dapat dihapus karena masih memiliki ${shadeCount} shade.`,
      };
    }
    await prisma.product.delete({ where: { id } });
  } catch {
    return { error: "Gagal menghapus produk." };
  }

  revalidateProductPaths();
  return { success: "Produk berhasil dihapus." };
}
