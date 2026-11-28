import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);
const VALID_STATUSES = new Set(["operational", "degraded", "down"]);
const VALID_ACTIVITIES = new Set(["active", "idle"]);
const VALID_ENVIRONMENTS = new Set(["Production", "Staging", "Development"]);

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function formatUtc(date: Date): string {
  const iso = date.toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
}

function serializeWebhookRow(row: {
  id: string;
  title: string;
  method: string;
  path: string;
  service: string;
  client: string;
  environment: string;
  url: string | null;
  status: string;
  activity: string;
  latencyMs: number;
  uptime: string;
  createdOn: Date;
  description: string;
  bars: number[];
}) {
  return {
    id: row.id,
    title: row.title,
    method: VALID_METHODS.has(row.method) ? row.method : "GET",
    path: row.path,
    url: row.url ?? undefined,
    service: row.service,
    client: row.client,
    environment: row.environment === "Staging" ? "Staging" : "Production",
    status: VALID_STATUSES.has(row.status) ? row.status : "operational",
    activity: VALID_ACTIVITIES.has(row.activity) ? row.activity : "active",
    // Your schema defines latencyMs as non-nullable Int; treat 0 on a "down" item as null in UI
    latencyMs: row.status === "down" ? null : row.latencyMs,
    uptime: row.uptime,
    createdOn: formatUtc(row.createdOn),
    description: row.description,
    bars: row.bars,
  };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "").trim();
    const pageParam = Number(searchParams.get("page") ?? "1");
    const pageSizeParam = Number(searchParams.get("pageSize") ?? "5");

    const page =
      Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;
    const pageSize =
      Number.isFinite(pageSizeParam) && pageSizeParam > 0
        ? Math.min(100, Math.floor(pageSizeParam))
        : 5;

    const where = q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { path: { contains: q, mode: "insensitive" as const } },
            { url: { contains: q, mode: "insensitive" as const } },
            { service: { contains: q, mode: "insensitive" as const } },
            { client: { contains: q, mode: "insensitive" as const } },
            { description: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : undefined;

    const [total, rows] = await Promise.all([
      prisma.webhook.count({ where }),
      prisma.webhook.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return NextResponse.json({
      items: rows.map(serializeWebhookRow),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  } catch (error) {
    console.error("[GET /api/endpoints]", error);
    return NextResponse.json(
      { error: "Failed to load API endpoints." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const client = typeof body.client === "string" ? body.client.trim() : "";
    const path = typeof body.path === "string" ? body.path.trim() : "";
    const url = typeof body.url === "string" ? body.url.trim() : "";
    const service = typeof body.service === "string" ? body.service.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";

    const rawMethod =
      typeof body.method === "string" ? body.method.toUpperCase() : "GET";
    const method = VALID_METHODS.has(rawMethod) ? rawMethod : "GET";

    const status =
      typeof body.status === "string" && VALID_STATUSES.has(body.status)
        ? body.status
        : "operational";

    const activity =
      typeof body.activity === "string" && VALID_ACTIVITIES.has(body.activity)
        ? body.activity
        : "active";

    const environment =
      typeof body.environment === "string" &&
      VALID_ENVIRONMENTS.has(body.environment)
        ? body.environment
        : "Production";

    if (!title) {
      return NextResponse.json(
        { error: "Please enter an API title." },
        { status: 400 },
      );
    }
    if (!client) {
      return NextResponse.json(
        { error: "Please enter a client name." },
        { status: 400 },
      );
    }
    if (!path || !path.startsWith("/") || /\s/.test(path)) {
      return NextResponse.json(
        { error: "Endpoint path must start with '/' and cannot contain spaces." },
        { status: 400 },
      );
    }
    if (url && !isValidHttpUrl(url)) {
      return NextResponse.json(
        { error: "Base URL must be a valid http:// or https:// URL." },
        { status: 400 },
      );
    }
    if (!service) {
      return NextResponse.json(
        { error: "Please enter a service name." },
        { status: 400 },
      );
    }

    let latencyDbValue = 0;
    if (status !== "down") {
      const numericLatency = Number(body.latencyMs);
      if (!Number.isFinite(numericLatency) || numericLatency < 1) {
        return NextResponse.json(
          { error: "Latency must be a valid number greater than or equal to 1 ms." },
          { status: 400 },
        );
      }
      latencyDbValue = Math.round(numericLatency);
    }

    const bars =
      status === "down"
        ? [40, 45, 60, 80, 100, 100, 100, 100, 100, 100, 100, 100]
        : [35, 38, 40, 37, 42, 39, 36, 41, 38, 37, 35, 38];

    const id =
      typeof body.id === "string" && body.id.trim()
        ? body.id.trim()
        : `ep_${crypto.randomUUID()}`;

    const created = await prisma.webhook.create({
      data: {
        id,
        title,
        method,
        path,
        url: url || null,
        service,
        client,
        environment,
        status,
        activity,
        latencyMs: latencyDbValue,
        uptime: status === "operational" ? "100.00%" : "98.50%",
        description:
          description ||
          `Monitored ${method} endpoint for ${client} (${service}).`,
        bars,
      },
    });

    return NextResponse.json(
      { endpoint: serializeWebhookRow(created) },
      { status: 201 },
    );
  } catch (error) {
    console.error("[POST /api/endpoints]", error);
    return NextResponse.json(
      { error: "Failed to save endpoint." },
      { status: 500 },
    );
  }
}