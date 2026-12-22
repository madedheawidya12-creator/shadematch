import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { feedbackSchema } from "@/lib/validators";
import { isOwner } from "@/lib/ownership";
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
    const result = feedbackSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validasi gagal", details: result.error.format() }, { status: 400 });
    }

    const { recommendationId, isMatch, note } = result.data;

    // Pastikan recommendation milik user yang login (Recommendation -> SkinProfile.userId).
    const recommendation = await prisma.recommendation.findUnique({
      where: { id: recommendationId },
      select: { profile: { select: { userId: true } } },
    });

    if (!recommendation) {
      return NextResponse.json(
        { error: "Rekomendasi tidak ditemukan" },
        { status: 404 },
      );
    }

    if (!isOwner(recommendation.profile.userId, session.user.id)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Cek apakah feedback sudah ada (mencegah data ganda)
    const existingFeedback = await prisma.feedback.findFirst({
      where: {
        recommendationId,
        userId: session.user.id,
      },
    });

    if (existingFeedback) {
      // Update feedback lama
      const updatedFeedback = await prisma.feedback.update({
        where: { id: existingFeedback.id },
        data: { isMatch, note },
      });
      return NextResponse.json({ success: true, feedback: updatedFeedback });
    }

    // Create feedback record baru
    const feedback = await prisma.feedback.create({
      data: {
        recommendationId,
        userId: session.user.id,
        isMatch,
        note,
      },
    });

    return NextResponse.json({ success: true, feedback });
  } catch (error) {
    console.error("Error creating feedback:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}