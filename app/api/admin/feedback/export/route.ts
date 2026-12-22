import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { buildFeedbackCsv, type FeedbackCsvRow } from "@/lib/csv";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const feedbacks = await prisma.feedback.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        recommendation: {
          include: {
            profile: { select: { depth: true, undertone: true } },
            shade: {
              include: {
                product: {
                  include: { brand: { select: { name: true } } },
                },
              },
            },
          },
        },
      },
    });

    // Hanya kolom non-PII yang diekspor (tanpa email, nama, atau ID user).
    const rows: FeedbackCsvRow[] = feedbacks.map((feedback) => ({
      createdAt: feedback.createdAt,
      brand: feedback.recommendation.shade.product.brand.name,
      product: feedback.recommendation.shade.product.name,
      shadeCode: feedback.recommendation.shade.code,
      shadeName: feedback.recommendation.shade.name,
      depth: feedback.recommendation.profile.depth,
      undertone: feedback.recommendation.profile.undertone,
      isMatch: feedback.isMatch,
      note: feedback.note,
    }));

    const csv = buildFeedbackCsv(rows);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="feedback-shadematch.csv"',
      },
    });
  } catch (error) {
    console.error("Error exporting feedback:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
