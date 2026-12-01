import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const slugParam = new URL(request.url).searchParams.get("slug");
    const lookupValue = slugParam || id;
    const leafSlug = lookupValue.split("/").pop() || lookupValue;

    const document = await prisma.document.findFirst({
      where: {
        OR: [
          { id: lookupValue },
          { slug: lookupValue },
          { slug: leafSlug },
          { href: `/documents/${lookupValue}` },
        ],
      },
      include: {
        webhook: true,
        cronJob: true,
      },
    });

    if (!document) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    return NextResponse.json({ document }, { status: 200 });
  } catch (error) {
    console.error("GET /api/documents/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to load document" },
      { status: 500 },
    );
  }
}