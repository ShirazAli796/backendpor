import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const p50Ms = Number(body?.p50Ms ?? 120);
    const p95Ms = Number(body?.p95Ms ?? 280);
    const avgLatencyMs = Number(body?.avgLatencyMs ?? Math.round((p50Ms + p95Ms) / 2));
    const requestsCount = Number(body?.requestsCount ?? 0);
    const errorCount = Number(body?.errorCount ?? 0);
    const uptimePct = Number(body?.uptimePct ?? 99.97);
    const bucketStart = body?.bucketStart ? new Date(body.bucketStart) : new Date();

    if (
      !Number.isFinite(p50Ms) ||
      p50Ms < 0 ||
      !Number.isFinite(p95Ms) ||
      p95Ms < 0 ||
      !Number.isFinite(requestsCount) ||
      requestsCount < 0 ||
      !Number.isFinite(errorCount) ||
      errorCount < 0 ||
      Number.isNaN(bucketStart.getTime())
    ) {
      return NextResponse.json(
        { error: "Invalid telemetry payload fields." },
        { status: 400 },
      );
    }

    const label =
      typeof body?.label === "string" && body.label.trim()
        ? body.label.trim()
        : bucketStart.toISOString().slice(11, 16);

    const bucket = await prisma.apiTelemetryBucket.create({
      data: {
        bucketStart,
        label,
        p50Ms: Math.round(p50Ms),
        p95Ms: Math.round(p95Ms),
        avgLatencyMs: Math.round(avgLatencyMs),
        requestsCount: Math.round(requestsCount),
        errorCount: Math.round(errorCount),
        uptimePct: Math.min(100, Math.max(0, uptimePct)),
        environment:
          typeof body?.environment === "string" && body.environment.trim()
            ? body.environment.trim()
            : "Production",
        webhookId: typeof body?.webhookId === "string" ? body.webhookId : null,
      },
    });

    return NextResponse.json({ bucket }, { status: 201 });
  } catch (error) {
    console.error("POST /api/telemetry/ingest failed:", error);
    return NextResponse.json(
      { error: "Failed to ingest telemetry bucket" },
      { status: 500 },
    );
  }
}