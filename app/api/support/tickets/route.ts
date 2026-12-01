import { NextRequest, NextResponse } from "next/server";
import {
  Prisma,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const CATEGORY_LABELS: Record<TicketCategory, string> = {
  API_ENDPOINTS: "API & Endpoints",
  WEBHOOKS: "Webhooks",
  CREDENTIALS_AUTH: "Credentials & Auth",
  RATE_LIMITS_QUOTAS: "Rate Limits & Quotas",
  CRON_WORKERS: "Cron & Workers",
};

function parseCategory(raw: string): TicketCategory {
  if (Object.values(TicketCategory).includes(raw as TicketCategory)) {
    return raw as TicketCategory;
  }
  switch (raw) {
    case "Webhooks":
      return TicketCategory.WEBHOOKS;
    case "Credentials & Auth":
      return TicketCategory.CREDENTIALS_AUTH;
    case "Rate Limits & Quotas":
      return TicketCategory.RATE_LIMITS_QUOTAS;
    case "Cron & Workers":
      return TicketCategory.CRON_WORKERS;
    default:
      return TicketCategory.API_ENDPOINTS;
  }
}

function parsePriority(raw: string): TicketPriority {
  if (Object.values(TicketPriority).includes(raw as TicketPriority)) {
    return raw as TicketPriority;
  }
  return TicketPriority.normal;
}

function parseStatus(raw: string): TicketStatus | null {
  if (raw === "in-progress" || raw === "in_progress") {
    return TicketStatus.in_progress;
  }
  if (Object.values(TicketStatus).includes(raw as TicketStatus)) {
    return raw as TicketStatus;
  }
  return null;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() ?? "";
    const statusParam = searchParams.get("status")?.trim() ?? "";
    const priorityParam = searchParams.get("priority")?.trim() ?? "";

    const where: Prisma.SupportTicketWhereInput = {};

    if (statusParam && statusParam !== "all" && statusParam !== "All") {
      const parsedStatus = parseStatus(statusParam);
      if (parsedStatus) {
        where.status = parsedStatus;
      }
    }

    if (priorityParam && priorityParam !== "all" && priorityParam !== "All") {
      if (
        Object.values(TicketPriority).includes(priorityParam as TicketPriority)
      ) {
        where.priority = priorityParam as TicketPriority;
      }
    }

    if (q) {
      where.OR = [
        { reference: { contains: q, mode: "insensitive" } },
        { subject: { contains: q, mode: "insensitive" } },
        { client: { contains: q, mode: "insensitive" } },
        { endpointOrResource: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }

    const tickets = await prisma.supportTicket.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ tickets }, { status: 200 });
  } catch (error) {
    console.error("GET /api/support/tickets failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch support tickets" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const subject = String(body?.subject ?? "").trim();
    const client = String(body?.client ?? "").trim();
    const endpointOrResource =
      String(body?.endpointOrResource ?? "").trim() || "General Workspace";
    const description = String(body?.description ?? "").trim();
    const category = parseCategory(String(body?.category ?? "API_ENDPOINTS").trim());
    const priority = parsePriority(String(body?.priority ?? "normal").trim());

    if (subject.length < 4 || subject.length > 140) {
      return NextResponse.json(
        { error: "Ticket subject must be between 4 and 140 characters." },
        { status: 400 },
      );
    }

    if (client.length < 2 || client.length > 100) {
      return NextResponse.json(
        { error: "Client name must be between 2 and 100 characters." },
        { status: 400 },
      );
    }

    if (endpointOrResource.length > 160) {
      return NextResponse.json(
        { error: "Affected endpoint or resource must be 160 characters or fewer." },
        { status: 400 },
      );
    }

    if (description.length < 10 || description.length > 2000) {
      return NextResponse.json(
        { error: "Description must be between 10 and 2,000 characters." },
        { status: 400 },
      );
    }

    const existingCount = await prisma.supportTicket.count();
    const reference = `SUP-${1049 + existingCount}-${Math.floor(10 + Math.random() * 89)}`;

    const now = new Date();
    const ticket = await prisma.supportTicket.create({
      data: {
        reference,
        subject,
        category,
        client,
        priority,
        status: TicketStatus.open,
        endpointOrResource,
        description,
        lastResponse: `Queued under ${CATEGORY_LABELS[category]} for engineering triage (SLA < 30 min).`,
        createdOn: now,
      },
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    console.error("POST /api/support/tickets failed:", error);
    return NextResponse.json(
      { error: "Failed to create support ticket" },
      { status: 500 },
    );
  }
}