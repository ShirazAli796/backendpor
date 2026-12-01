import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function formatRelativeLabel(date: Date, isResolved: boolean): string {
  const diffMins = Math.max(1, Math.floor((Date.now() - date.getTime()) / 60_000));
  const prefix = isResolved ? "Resolved" : "Started";
  if (diffMins < 60) return `${prefix} ${diffMins} min ago`;
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return mins > 0
    ? `${prefix} ${hours}h ${mins}m ago`
    : `${prefix} ${hours}h ago`;
}

function formatCompactRequests(total: number): string {
  if (total >= 1_000_000) return `${(total / 1_000_000).toFixed(2)}M`;
  if (total >= 1_000) return `${(total / 1_000).toFixed(1)}K`;
  return String(total);
}

export async function GET() {
  try {
    const now = Date.now();
    const last24h = new Date(now - 24 * 60 * 60 * 1000);
    const prev24h = new Date(now - 48 * 60 * 60 * 1000);
    const last30d = new Date(now - 30 * 24 * 60 * 60 * 1000);

    const [buckets30d, recentBuckets, incidents, webhooks] = await Promise.all([
      prisma.apiTelemetryBucket.findMany({
        where: { bucketStart: { gte: last30d } },
        orderBy: { bucketStart: "asc" },
      }),
      prisma.apiTelemetryBucket.findMany({
        orderBy: { bucketStart: "desc" },
        take: 10,
      }),
      prisma.apiIncident.findMany({
        orderBy: { startedAt: "desc" },
        take: 6,
      }),
      prisma.webhook.findMany(),
    ]);

    const chartSeries = [...recentBuckets].reverse().map((b) => ({
      label: b.label,
      p50: b.p50Ms,
      p95: b.p95Ms,
      reqs: Math.max(1, Math.round(b.requestsCount / 1000)),
    }));

    const curr24hBuckets = buckets30d.filter(
      (b) => b.bucketStart.getTime() >= last24h.getTime(),
    );
    const prev24hBuckets = buckets30d.filter(
      (b) =>
        b.bucketStart.getTime() >= prev24h.getTime() &&
        b.bucketStart.getTime() < last24h.getTime(),
    );

    const reqs24h = curr24hBuckets.reduce((s, b) => s + b.requestsCount, 0);
    const prevReqs24h = prev24hBuckets.reduce((s, b) => s + b.requestsCount, 0);
    const errors24h = curr24hBuckets.reduce((s, b) => s + b.errorCount, 0);

    const deltaPct =
      prevReqs24h > 0
        ? (((reqs24h - prevReqs24h) / prevReqs24h) * 100).toFixed(1)
        : null;

    const avgLatency =
      curr24hBuckets.length > 0
        ? Math.round(
            curr24hBuckets.reduce((s, b) => s + b.avgLatencyMs, 0) /
              curr24hBuckets.length,
          )
        : webhooks.length > 0
          ? Math.round(
              webhooks.reduce((s, w) => s + (w.latencyMs || 0), 0) /
                webhooks.length,
            )
          : 0;

    const latestBucket = recentBuckets[0];
    const p95Latency = latestBucket ? latestBucket.p95Ms : avgLatency;

    const uptime30d =
      buckets30d.length > 0
        ? (
            buckets30d.reduce((s, b) => s + b.uptimePct, 0) / buckets30d.length
          ).toFixed(2)
        : webhooks.length > 0
          ? (
              (webhooks.filter((w) => w.status === "operational").length /
                webhooks.length) *
              100
            ).toFixed(2)
          : "100.00";

    const errorRatePct =
      reqs24h > 0 ? ((errors24h / reqs24h) * 100).toFixed(2) : "0.00";

    return NextResponse.json(
      {
        kpis: {
          uptimeValue: `${uptime30d}%`,
          uptimeHint: "Target 99.9%",
          avgLatencyValue: `${avgLatency} ms`,
          avgLatencyHint: `p95: ${p95Latency} ms`,
          requestsValue: formatCompactRequests(reqs24h),
          requestsHint:
            deltaPct !== null
              ? `${Number(deltaPct) >= 0 ? "+" : ""}${deltaPct}% vs yesterday`
              : `${curr24hBuckets.length} telemetry windows`,
          errorRateValue: `${errorRatePct}%`,
          errorRateHint: "5xx + timeouts",
        },
        chartSeries,
        incidents: incidents.map((inc) => ({
          id: inc.id,
          title: inc.title,
          time: formatRelativeLabel(
            inc.resolvedAt ?? inc.startedAt,
            inc.status === "Resolved",
          ),
          status: inc.status,
          tone: inc.tone,
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET /api/monitoring/overview failed:", error);
    return NextResponse.json(
      { error: "Failed to compute API monitoring overview" },
      { status: 500 },
    );
  }
}