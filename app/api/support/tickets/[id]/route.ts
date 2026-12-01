import { NextRequest, NextResponse } from "next/server";
import { TicketStatus } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.supportTicket.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Support ticket not found" },
        { status: 404 },
      );
    }

    const rawStatus = String(body?.status ?? "").trim();
    const nextStatus: TicketStatus =
      rawStatus === "in-progress" || rawStatus === "in_progress"
        ? TicketStatus.in_progress
        : Object.values(TicketStatus).includes(rawStatus as TicketStatus)
          ? (rawStatus as TicketStatus)
          : existing.status === TicketStatus.resolved
            ? TicketStatus.open
            : TicketStatus.resolved;

    const nextResponse =
      typeof body?.lastResponse === "string" && body.lastResponse.trim()
        ? body.lastResponse.trim()
        : nextStatus === TicketStatus.resolved
          ? "Marked as resolved in Integration Support portal."
          : "Ticket reopened and assigned for engineering follow-up.";

    const updated = await prisma.supportTicket.update({
      where: { id },
      data: {
        status: nextStatus,
        lastResponse: nextResponse,
      },
    });

    return NextResponse.json({ ticket: updated }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/support/tickets/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to update support ticket" },
      { status: 500 },
    );
  }
}