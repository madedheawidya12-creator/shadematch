import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { feedbackSchema } from "@/lib/validators";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const result = feedbackSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validasi gagal", details: result.error.format() }, { status: 400 });
    }

    const { recommendationId, isMatch, note } = result.data;

    // Create feedback record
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