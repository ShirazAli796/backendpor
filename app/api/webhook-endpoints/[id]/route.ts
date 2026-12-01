import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Environment } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.webhookEndpoint.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Webhook endpoint not found" },
        { status: 404 },
      );
    }

    const action = String(body?.action ?? "").trim();

    if (action === "rotate_secret") {
      const prefix =
        existing.environment === Environment.Production
          ? "whsec_live_"
          : "whsec_test_";
      const nextSecret = `${prefix}${crypto.randomBytes(16).toString("hex")}`;

      const updated = await prisma.webhookEndpoint.update({
        where: { id },
        data: { secret: nextSecret },
      });

      return NextResponse.json({ endpoint: updated }, { status: 200 });
    }

    if (action === "test_dispatch") {
      const updated = await prisma.webhookEndpoint.update({
        where: { id },
        data: {
          status: "active",
          lastCode: 200,
          lastDelivery: "Just now",
          successRate: Math.min(100, Number(existing.successRate) || 99.9),
        },
      });

      return NextResponse.json({ endpoint: updated }, { status: 200 });
    }

    const updated = await prisma.webhookEndpoint.update({
      where: { id },
      data: {
        status:
          typeof body?.status === "string" && body.status.trim()
            ? body.status.trim()
            : existing.status,
      },
    });

    return NextResponse.json({ endpoint: updated }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/webhook-endpoints/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to update webhook endpoint" },
      { status: 500 },
    );
  }
}