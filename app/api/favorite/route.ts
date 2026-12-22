import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { favoriteSchema } from "@/lib/validators";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Cek role CUSTOMER
    if (session.user.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const result = favoriteSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validasi gagal", details: result.error.format() }, { status: 400 });
    }

    const { shadeId } = result.data;

    // Pastikan shade benar-benar ada di database.
    const shade = await prisma.shade.findUnique({
      where: { id: shadeId },
      select: { id: true },
    });
    if (!shade) {
      return NextResponse.json(
        { error: "Shade tidak ditemukan" },
        { status: 404 },
      );
    }

    // Check if already favorited
    const existing = await prisma.favorite.findFirst({
      where: {
        userId: session.user.id,
        shadeId,
      },
    });

    if (existing) {
      // Already favorited, remove it
      await prisma.favorite.delete({
        where: { id: existing.id },
      });
      return NextResponse.json({ success: false, toggled: true });
    } else {
      // Add to favorites
      const favorite = await prisma.favorite.create({
        data: {
          userId: session.user.id,
          shadeId,
        },
      });
      return NextResponse.json({ success: true, toggled: false, favorite });
    }
  } catch (error) {
    console.error("Error toggling favorite:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}