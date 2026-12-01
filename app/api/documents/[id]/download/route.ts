import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStorageDriver } from "@/lib/storage";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;

    const doc = await prisma.document.findFirst({
      where: { OR: [{ id }, { slug: id }] },
    });

    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const downloadName = doc.fileName || `${doc.slug}.md`;
    const mimeType = doc.fileMimeType || "text/plain; charset=utf-8";

    let body: BodyInit;

    if (doc.storageKey && doc.storageProvider === "local") {
      const driver = getStorageDriver();
      const buffer = await driver.read(doc.storageKey);
      body = new Uint8Array(buffer);
    } else if (doc.fileContent) {
      body = doc.fileContent;
    } else {
      body = `# ${doc.title}\n\n${doc.description}\n`;
    }

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `attachment; filename="${encodeURIComponent(downloadName)}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/documents/[id]/download failed:", error);
    return NextResponse.json(
      { error: "Failed to download document" },
      { status: 500 },
    );
  }
}