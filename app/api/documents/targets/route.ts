import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [apis, cronJobs, webhookEndpoints] = await Promise.all([
      prisma.webhook.findMany({
        select: {
          id: true,
          title: true,
          method: true,
          path: true,
          service: true,
          client: true,
          environment: true,
        },
        orderBy: { title: "asc" },
      }),
      prisma.cronJob.findMany({
        select: {
          id: true,
          name: true,
          schedule: true,
          target: true,
          service: true,
          client: true,
          environment: true,
        },
        orderBy: { name: "asc" },
      }),
      prisma.webhookEndpoint.findMany({
        select: {
          id: true,
          name: true,
          url: true,
          client: true,
          environment: true,
          events: true,
        },
        orderBy: { name: "asc" },
      }),
    ]);

    return NextResponse.json(
      { apis, cronJobs, webhookEndpoints },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET /api/documents/targets failed:", error);
    return NextResponse.json(
      { error: "Failed to load integration targets" },
      { status: 500 },
    );
  }
}