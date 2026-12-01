"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileText,
  KeyRound,
  RefreshCw,
  Server,
  Webhook,
} from "lucide-react";

/*
  Palette: deep #0B4F9C · bright #0A84D6 · sky #1EA7E8 · light #5BB5F5
           tint #CFEAFB · pale #E8F5FE · canvas #F2F9FE
*/

type DashboardSummary = {
  workspaceName: string;
  apiVersion: string;
  region: string;
  latencyThresholdMs: number;
  activeEndpointsCount: number;
  totalEndpointsCount: number;
  degradedCount: number;
  primaryIssuePath: string | null;
  totalIntegrationsCount: number;
  totalRequests24h: number;
  avgLatencyMs: number;
  webhookEndpointsCount: number;
  avgWebhookSuccess: number;
  documentsCount: number;
  openTicketsCount: number;
};

type KeyIntegrationItem = {
  id: string;
  title: string;
  method: string;
  path: string;
  client: string;
  latencyMs: number;
  status: string;
};

type WebhookQueueItem = {
  id: string;
  title: string;
  client: string;
  delivered: number;
  window: string;
  urgent: boolean;
};

type RecentSpecItem = {
  id: string;
  name: string;
  title: string;
  href: string;
  meta: string;
  createdAt: string;
};

type DashboardPayload = {
  summary: DashboardSummary;
  keyIntegrations: KeyIntegrationItem[];
  webhookQueues: WebhookQueueItem[];
  recentSpecs: RecentSpecItem[];
};

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";
const link = "text-sm font-medium text-[#0A84D6] hover:underline";

function formatCompactCount(num: number): string {
  if (!Number.isFinite(num) || num <= 0) return "0";
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}

function formatRelativeTime(iso?: string): string {
  if (!iso) return "Recently";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently";
  const diffMins = Math.floor((Date.now() - date.getTime()) / 60_000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function isHealthyStatus(status: string): boolean {
  const lower = status.toLowerCase();
  return lower === "operational" || lower === "active" || lower === "healthy";
}

export default function DashboardPage() {
  const [data, setData] = React.useState<DashboardPayload | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [fetchError, setFetchError] = React.useState<string | null>(null);

  const loadDashboard = React.useCallback(async (opts?: { silent?: boolean }) => {
    const silent = opts?.silent ?? false;
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setFetchError(null);

    try {
      const res = await fetch("/api/dashboard", {
        method: "GET",
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || "Failed to load dashboard overview.");
      }
      setData(json as DashboardPayload);
    } catch (err) {
      setFetchError(
        err instanceof Error
          ? err.message
          : "Unable to connect to dashboard endpoint.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const summary = data?.summary;
  const integrations = data?.keyIntegrations ?? [];
  const webhookQueues = data?.webhookQueues ?? [];
  const specs = data?.recentSpecs ?? [];

  const stats = React.useMemo(() => {
    const activeCount = summary?.activeEndpointsCount ?? 0;
    const totalEndpoints = summary?.totalEndpointsCount ?? 0;
    const avgLatency = summary?.avgLatencyMs ?? 0;
    const requests24h = summary?.totalRequests24h ?? 0;
    const webhookSuccess = summary?.avgWebhookSuccess ?? 100;
    const webhookEndpoints = summary?.webhookEndpointsCount ?? 0;
    const docsCount = summary?.documentsCount ?? 0;
    const apiVer = summary?.apiVersion ?? "v2.14";

    return [
      {
        label: "Active Endpoints",
        value: isLoading ? "—" : String(activeCount),
        hint: `${totalEndpoints} total · ${avgLatency > 0 ? `${avgLatency}ms avg latency` : "0ms latency"}`,
        icon: Server,
        color: "from-[#0B4F9C] to-[#0A84D6]",
      },
      {
        label: "Recorded Runs & Hits",
        value: isLoading ? "—" : formatCompactCount(requests24h),
        hint: `${summary?.totalIntegrationsCount ?? 0} active integrations`,
        icon: Activity,
        color: "from-[#0A84D6] to-[#1EA7E8]",
      },
      {
        label: "Webhook Deliveries",
        value: isLoading ? "—" : `${webhookSuccess}%`,
        hint: `${webhookEndpoints} client webhook${webhookEndpoints === 1 ? "" : "s"} configured`,
        icon: Webhook,
        color: "from-[#1EA7E8] to-[#5BB5F5]",
      },
      {
        label: "API Specs & Docs",
        value: isLoading ? "—" : String(docsCount),
        hint: `Schema ${apiVer} · ${summary?.openTicketsCount ?? 0} open tickets`,
        icon: FileText,
        color: "from-[#0A6AC0] to-[#1EA7E8]",
      },
    ];
  }, [isLoading, summary]);

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B4F9C] via-[#0A6AC0] to-[#1EA7E8] p-6 text-white shadow-lg shadow-[#0A84D6]/20 md:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 size-72 rounded-full bg-[#5BB5F5]/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-40 size-60 rounded-full bg-white/15 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-widest text-[#CFEAFB]">
              {summary?.workspaceName ?? "Integration Portal"} ·{" "}
              {summary?.region ?? "eu-central-1 (Frankfurt)"}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">
              Developer Console
            </h1>
            {isLoading ? (
              <p className="max-w-lg text-sm text-[#E8F5FE]/90">
                Loading live endpoint health, webhook queues, and integration
                metrics...
              </p>
            ) : (
              <p className="max-w-lg text-sm text-[#E8F5FE]/90">
                <span className="font-semibold text-white">
                  {summary?.degradedCount ?? 0}{" "}
                  {(summary?.degradedCount ?? 0) === 1
                    ? "endpoint"
                    : "endpoints"}
                </span>{" "}
                flagged outside operational status
                {summary?.primaryIssuePath ? (
                  <>
                    {" "}
                    on{" "}
                    <code className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-xs text-white">
                      {summary.primaryIssuePath}
                    </code>
                  </>
                ) : null}{" "}
                and{" "}
                <span className="font-semibold text-white">
                  {summary?.totalIntegrationsCount ?? 0} integrations
                </span>{" "}
                are currently tracked.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={isLoading || isRefreshing}
              onClick={() => void loadDashboard({ silent: true })}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/30 bg-white/10 px-3.5 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw
                className={`size-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              {isRefreshing ? "Syncing..." : "Refresh"}
            </button>
            <Link
              href="/api-monitoring"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-[#0B4F9C] shadow transition hover:bg-[#E8F5FE]"
            >
              Monitor APIs <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/documents"
              className="inline-flex h-10 items-center rounded-lg border border-white/30 bg-white/10 px-4 text-sm font-medium backdrop-blur transition hover:bg-white/20"
            >
              API Docs
            </Link>
          </div>
        </div>
      </section>

      {/* Error Banner */}
      {fetchError && (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-xl border border-red-300 bg-red-50/80 p-4 text-xs text-red-800 sm:flex-row sm:items-center sm:justify-between dark:border-red-500/40 dark:bg-red-950/20 dark:text-red-300"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0 text-red-600 dark:text-red-400" />
            <span>{fetchError}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-red-300 bg-white px-2.5 font-semibold text-red-700 hover:bg-red-50 dark:border-red-500/40 dark:bg-card dark:text-red-200"
          >
            Try again
          </button>
        </div>
      )}

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className={`group p-5 transition-all hover:-translate-y-0.5 hover:border-[#5BB5F5] hover:shadow-md hover:shadow-[#0A84D6]/10 ${card}`}
          >
            <div className="flex items-start justify-between">
              <div
                className={`flex size-10 items-center justify-center rounded-lg bg-gradient-to-br ${s.color} text-white shadow-sm`}
              >
                <s.icon className="size-5" />
              </div>
              <ArrowUpRight className="size-4 text-[#1EA7E8] opacity-0 transition group-hover:opacity-100" />
            </div>
            {isLoading ? (
              <div className="mt-4 h-9 w-24 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
            ) : (
              <p className="mt-4 text-3xl font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
                {s.value}
              </p>
            )}
            <p className="text-sm font-medium text-foreground/80">{s.label}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.hint}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Monitored integrations */}
        <section className={`lg:col-span-3 ${card}`}>
          <header className="flex items-center justify-between border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
            <div>
              <h2 className="text-base font-semibold">Key Integrations</h2>
              <p className="text-xs text-muted-foreground">
                Client endpoints and current response times
              </p>
            </div>
            <Link href="/api-monitoring" className={link}>
              View all
            </Link>
          </header>
          <ul className="divide-y divide-[#E8F5FE] dark:divide-border">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <li key={`int-skel-${idx}`} className="flex items-center gap-4 px-5 py-4">
                  <div className="size-14 shrink-0 animate-pulse rounded-lg bg-[#E8F5FE] dark:bg-muted" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-44 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                    <div className="h-3 w-64 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                  </div>
                </li>
              ))
            ) : integrations.length === 0 ? (
              <li className="px-5 py-8 text-center text-xs text-muted-foreground">
                No monitored endpoints found yet. Add endpoints in{" "}
                <Link href="/api-monitoring" className={link}>
                  API Monitoring
                </Link>
                .
              </li>
            ) : (
              integrations.map((item) => {
                const healthy = isHealthyStatus(item.status);
                return (
                  <li
                    key={item.id}
                    className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[#F2F9FE] dark:hover:bg-muted/40"
                  >
                    <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0B4F9C] dark:bg-[#0A84D6]/15 dark:text-[#8FD3FA]">
                      <span className="font-mono text-xs font-bold leading-none">
                        {item.method}
                      </span>
                      <span className="mt-1 font-mono text-[10px] text-muted-foreground">
                        {item.latencyMs} ms
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-sm font-medium">
                        {item.path}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span>{item.title}</span>
                        <span className="inline-flex items-center gap-1">
                          <KeyRound className="size-3" /> {item.client}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${
                        healthy
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
                      }`}
                    >
                      {item.status}
                    </span>
                  </li>
                );
              })
            )}
          </ul>
        </section>

        {/* Webhook delivery health */}
        <section className={`lg:col-span-2 ${card}`}>
          <header className="flex items-center justify-between border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
            <div>
              <h2 className="text-base font-semibold">Webhook Queues</h2>
              <p className="text-xs text-muted-foreground">
                Success rate per configured client endpoint
              </p>
            </div>
            <Link href="/webhooks" className={link}>
              Configure
            </Link>
          </header>
          <ul className="space-y-5 p-5">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <li key={`q-skel-${idx}`} className="space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                  <div className="h-2 w-full animate-pulse rounded-full bg-[#F2F9FE] dark:bg-muted/70" />
                </li>
              ))
            ) : webhookQueues.length === 0 ? (
              <li className="py-6 text-center text-xs text-muted-foreground">
                No client webhooks registered yet.{" "}
                <Link href="/webhooks" className={link}>
                  Add a webhook
                </Link>
                .
              </li>
            ) : (
              webhookQueues.map((q) => (
                <li key={q.id} className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-sm font-medium">
                        {q.title}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {q.client}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        q.urgent
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400"
                          : "bg-[#E8F5FE] text-[#0A6AC0] dark:bg-sky-500/15 dark:text-sky-300"
                      }`}
                    >
                      {q.window}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#E8F5FE] dark:bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0A84D6] to-[#5BB5F5]"
                      style={{ width: `${q.delivered}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {q.delivered}% delivery success rate
                  </p>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      {/* Recent specs & guides */}
      <section className={card}>
        <header className="flex items-center justify-between border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
          <div>
            <h2 className="text-base font-semibold">
              Recent Specs &amp; Guides
            </h2>
            <p className="text-xs text-muted-foreground">
              Latest schemas and integration documentation
            </p>
          </div>
          <Link href="/documents" className={link}>
            All documents
          </Link>
        </header>
        {isLoading ? (
          <div className="grid divide-y divide-[#E8F5FE] md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-border">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={`doc-skel-${idx}`} className="flex items-center gap-3 p-5">
                <div className="size-10 shrink-0 animate-pulse rounded-lg bg-[#E8F5FE] dark:bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                  <div className="h-3 w-28 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                </div>
              </div>
            ))}
          </div>
        ) : specs.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-muted-foreground">
            No specs or guides uploaded yet. Visit{" "}
            <Link href="/documents" className={link}>
              Documents
            </Link>{" "}
            to publish schemas and runbooks.
          </div>
        ) : (
          <ul className="grid divide-y divide-[#E8F5FE] md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-border">
            {specs.map((s) => (
              <li
                key={s.id}
                className="flex items-center gap-3 p-5 transition-colors hover:bg-[#F2F9FE] dark:hover:bg-muted/40"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0A84D6] dark:bg-sky-500/15 dark:text-sky-300">
                  <FileText className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={s.href}
                    className="block truncate font-mono text-sm font-medium hover:text-[#0A84D6]"
                  >
                    {s.name}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    {s.meta}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3" /> {formatRelativeTime(s.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="flex items-center justify-center gap-1.5 pb-2 text-xs text-muted-foreground">
        <CheckCircle2 className="size-3.5 text-[#1EA7E8]" />
        API keys, webhook signatures, and integration access logs are audited.
      </p>
    </div>
  );
}