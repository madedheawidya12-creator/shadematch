"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { shadeSchema, shadeUpdateSchema } from "@/lib/validators";
import { hexToLab } from "@/lib/recommender/color";
import type { AdminActionState } from "@/lib/admin-action-state";

async function isAdmin(): Promise<boolean> {
  const session = await auth();
  return session?.user?.role === "ADMIN";
}

function revalidateShadePaths() {
  revalidatePath("/admin/shade");
  revalidatePath("/admin/produk");
}

export async function saveShadeAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  if (!(await isAdmin())) {
    return { error: "Akses ditolak. Hanya admin yang dapat mengubah data." };
  }

  const rawId = formData.get("id");
  const id = typeof rawId === "string" && rawId.length > 0 ? rawId : null;

  const input = {
    productId: formData.get("productId"),
    code: formData.get("code"),
    name: formData.get("name"),
    hex: formData.get("hex"),
    undertone: formData.get("undertone"),
    depth: formData.get("depth"),
    ...(id ? { id } : {}),
  };

  const parsed = id
    ? shadeUpdateSchema.safeParse(input)
    : shadeSchema.safeParse(input);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const data = parsed.data;

  try {
    const product = await prisma.product.findUnique({
      where: { id: data.productId },
      select: { id: true },
    });
    if (!product) return { error: "Produk tidak ditemukan." };

    const duplicate = await prisma.shade.findFirst({
      where: {
        productId: data.productId,
        code: data.code,
        ...(id ? { NOT: { id } } : {}),
      },
      select: { id: true },
    });
    if (duplicate) {
      return { error: "Kode shade sudah dipakai pada produk ini." };
    }

    // LAB selalu dihitung otomatis dari hex, admin tidak mengisi manual.
    const { L, a, b } = hexToLab(data.hex);
    const payload = {
      productId: data.productId,
      code: data.code,
      name: data.name,
      hex: data.hex.toUpperCase(),
      labL: L,
      labA: a,
      labB: b,
      undertone: data.undertone,
      depth: data.depth,
    };

    if (id) {
      const existing = await prisma.shade.findUnique({ where: { id } });
      if (!existing) return { error: "Shade tidak ditemukan." };
      await prisma.shade.update({ where: { id }, data: payload });
    } else {
      await prisma.shade.create({ data: payload });
    }
  } catch {
    return { error: "Gagal menyimpan shade. Silakan coba lagi." };
  }

  revalidateShadePaths();
  return {
    success: id ? "Shade berhasil diperbarui." : "Shade berhasil ditambahkan.",
  };
}

export async function deleteShadeAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  if (!(await isAdmin())) {
    return { error: "Akses ditolak. Hanya admin yang dapat mengubah data." };
  }

  const id = formData.get("id");
  if (typeof id !== "string" || id.length === 0) {
    return { error: "ID shade tidak valid." };
  }

  try {
    const [recommendationCount, favoriteCount, returnCount] = await Promise.all([
      prisma.recommendation.count({ where: { shadeId: id } }),
      prisma.favorite.count({ where: { shadeId: id } }),
      prisma.returnRecord.count({ where: { shadeId: id } }),
    ]);

    if (recommendationCount + favoriteCount + returnCount > 0) {
      return {
        error:
          `Shade tidak dapat dihapus karena masih dipakai di rekomendasi ` +
          `(${recommendationCount}), favorit (${favoriteCount}), dan data retur ` +
          `(${returnCount}).`,
      };
    }

    await prisma.shade.delete({ where: { id } });
  } catch {
    return { error: "Gagal menghapus shade." };
  }

  revalidateShadePaths();
  return { success: "Shade berhasil dihapus." };
}
