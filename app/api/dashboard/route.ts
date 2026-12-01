import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [
      webhooksRes,
      cronJobsRes,
      endpointsRes,
      documentsRes,
      ticketsRes,
      settingsRes,
    ] = await Promise.allSettled([
      prisma.webhook.findMany({
        orderBy: { updatedAt: "desc" },
      }),
      prisma.cronJob.findMany({
        orderBy: { updatedAt: "desc" },
      }),
      prisma.webhookEndpoint.findMany({
        orderBy: { updatedAt: "desc" },
      }),
      prisma.document.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.supportTicket.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.workspaceSetting.findUnique({
        where: { id: "default" },
      }),
    ]);

    const webhooks = webhooksRes.status === "fulfilled" ? webhooksRes.value : [];
    const cronJobs = cronJobsRes.status === "fulfilled" ? cronJobsRes.value : [];
    const endpoints =
      endpointsRes.status === "fulfilled" ? endpointsRes.value : [];
    const documents =
      documentsRes.status === "fulfilled" ? documentsRes.value : [];
    const tickets =
      ticketsRes.status === "fulfilled" ? ticketsRes.value : [];
    const settings =
      settingsRes.status === "fulfilled" ? settingsRes.value : null;

    const activeEndpointsCount = webhooks.filter(
      (w) => w.status === "operational",
    ).length;

    const degradedOrFailedEndpoints = webhooks.filter(
      (w) => w.status !== "operational",
    );

    const avgLatencyMs =
      webhooks.length > 0
        ? Math.round(
            webhooks.reduce((sum, w) => sum + (Number(w.latencyMs) || 0), 0) /
              webhooks.length,
          )
        : 0;

    const totalWebhookBars = webhooks.reduce(
      (sum, w) =>
        sum +
        (Array.isArray(w.bars)
          ? w.bars.reduce((a, b) => a + (Number(b) || 0), 0)
          : 0),
      0,
    );

    const totalCronRuns = cronJobs.reduce(
      (sum, j) =>
        sum +
        (Array.isArray(j.runs)
          ? j.runs.reduce((a, b) => a + (Number(b) || 0), 0)
          : 0),
      0,
    );

    const avgWebhookSuccess =
      endpoints.length > 0
        ? Number(
            (
              endpoints.reduce(
                (sum, ep) => sum + (Number(ep.successRate) || 0),
                0,
              ) / endpoints.length
            ).toFixed(1),
          )
        : 100.0;

    const openTicketsCount = tickets.filter(
      (t) => t.status !== "resolved",
    ).length;

    return NextResponse.json(
      {
        summary: {
          workspaceName: settings?.workspaceName ?? "Integration Portal",
          apiVersion: settings?.apiVersion ?? "v2.14",
          region: settings?.region ?? "eu-central-1 (Frankfurt)",
          latencyThresholdMs: settings?.latencyThresholdMs ?? 800,
          activeEndpointsCount,
          totalEndpointsCount: webhooks.length,
          degradedCount: degradedOrFailedEndpoints.length,
          primaryIssuePath: degradedOrFailedEndpoints[0]?.path ?? null,
          totalIntegrationsCount:
            webhooks.length + cronJobs.length + endpoints.length,
          totalRequests24h: totalWebhookBars + totalCronRuns,
          avgLatencyMs,
          webhookEndpointsCount: endpoints.length,
          avgWebhookSuccess,
          documentsCount: documents.length,
          openTicketsCount,
        },
        keyIntegrations: webhooks.slice(0, 4).map((w) => ({
          id: w.id,
          title: w.title,
          method: w.method,
          path: w.path,
          client: w.client,
          latencyMs: w.latencyMs,
          status: w.status,
        })),
        webhookQueues: endpoints.slice(0, 4).map((ep) => {
          const delivered = Math.max(
            0,
            Math.min(100, Math.round(Number(ep.successRate) || 0)),
          );
          const threshold = settings?.latencyThresholdMs ?? 800;
          const isFailing =
            String(ep.status).toLowerCase() === "failing" || delivered < 75;
          return {
            id: ep.id,
            title: ep.events?.[0] ?? ep.name,
            client: ep.client,
            delivered,
            window: isFailing
              ? `Alert > ${threshold}ms`
              : ep.lastDelivery || "Last 1h",
            urgent: isFailing,
          };
        }),
        recentSpecs: documents.slice(0, 3).map((d) => ({
          id: d.id,
          name: d.fileName || `${d.slug}.md`,
          title: d.title,
          href: d.href || "/documents",
          meta: `${d.category} · ${d.version}${
            d.fileSize ? ` · ${Math.max(1, Math.round(d.fileSize / 1024))} KB` : ""
          }`,
          createdAt: d.createdAt,
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET /api/dashboard failed:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard telemetry" },
      { status: 500 },
    );
  }
}