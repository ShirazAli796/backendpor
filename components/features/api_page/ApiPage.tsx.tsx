"use client";

import * as React from "react";
import {
  Activity,
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gauge,
  Globe,
  Loader2,
  Plus,
  Search,
  Server,
} from "lucide-react";

import { Modal } from "@/components/custom/modal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Status = "operational" | "degraded" | "down";
type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type ActivityState = "active" | "idle";
type IncidentTone = "ok" | "warn" | "down";

type EndpointItem = {
  id: string;
  title: string;
  method: HttpMethod;
  path: string;
  url?: string;
  service: string;
  client: string;
  environment: "Production" | "Staging";
  status: Status;
  activity: ActivityState;
  latencyMs: number | null;
  uptime: string;
  createdOn: string;
  description: string;
  bars: number[];
};

type TelemetryPoint = {
  label: string;
  p50: number;
  p95: number;
  reqs: number;
};

type IncidentItem = {
  id: string;
  title: string;
  time: string;
  status: string;
  tone: IncidentTone;
};

type OverviewKpis = {
  uptimeValue: string;
  uptimeHint: string;
  avgLatencyValue: string;
  avgLatencyHint: string;
  requestsValue: string;
  requestsHint: string;
  errorRateValue: string;
  errorRateHint: string;
};

type OverviewResponse = {
  kpis?: Partial<OverviewKpis>;
  chartSeries?: TelemetryPoint[];
  incidents?: IncidentItem[];
};

const PAGE_SIZE = 5;

const DEFAULT_KPIS: OverviewKpis = {
  uptimeValue: "—",
  uptimeHint: "Target 99.9%",
  avgLatencyValue: "—",
  avgLatencyHint: "p95: —",
  requestsValue: "—",
  requestsHint: "Last 24h window",
  errorRateValue: "—",
  errorRateHint: "5xx + timeouts",
};

const statusStyle: Record<Status, { label: string; cls: string; dot: string }> =
  {
    operational: {
      label: "Operational",
      cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
      dot: "bg-emerald-500",
    },
    degraded: {
      label: "Degraded",
      cls: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
      dot: "bg-amber-500",
    },
    down: {
      label: "Down",
      cls: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
      dot: "bg-red-500",
    },
  };

const methodStyle: Record<HttpMethod, string> = {
  GET: "bg-[#E8F5FE] text-[#0A6AC0] dark:bg-sky-500/15 dark:text-sky-300",
  POST: "bg-[#0B4F9C] text-white",
  PUT: "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300",
  PATCH: "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300",
  DELETE: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
};

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";

const inputCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

const selectTriggerCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

function isValidOptionalUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function TelemetryChart({
  metric,
  series,
  isLoading,
}: {
  metric: "latency" | "requests";
  series: TelemetryPoint[];
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="flex h-52 w-full items-center justify-center rounded-lg bg-[#F2F9FE]/60 text-xs text-muted-foreground dark:bg-muted/30">
        <span className="inline-flex items-center gap-2">
          <Loader2 className="size-4 animate-spin text-[#0A84D6]" />
          Loading telemetry buckets...
        </span>
      </div>
    );
  }

  if (!series.length) {
    return (
      <div className="flex h-52 w-full items-center justify-center rounded-lg border border-dashed border-[#CFEAFB] bg-[#F2F9FE]/40 px-4 text-center text-xs text-muted-foreground dark:border-border dark:bg-muted/20">
        No telemetry buckets recorded yet. Ingest metrics via{" "}
        <code className="mx-1 rounded bg-[#E8F5FE] px-1.5 py-0.5 font-mono text-[11px] text-[#0B4F9C] dark:bg-muted dark:text-foreground">
          POST /api/telemetry/ingest
        </code>{" "}
        to populate the chart.
      </div>
    );
  }

  const width = 640;
  const height = 210;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const peakPrimary = Math.max(
    ...series.map((d) => (metric === "latency" ? d.p95 : d.reqs)),
    10,
  );
  const maxVal =
    metric === "latency"
      ? Math.max(200, Math.ceil((peakPrimary * 1.15) / 100) * 100)
      : Math.max(20, Math.ceil((peakPrimary * 1.15) / 20) * 20);

  const toPoint = (idx: number, val: number) => {
    const x = padL + (idx / Math.max(1, series.length - 1)) * plotW;
    const clamped = Math.min(maxVal, Math.max(0, val));
    const y = padT + plotH - (clamped / maxVal) * plotH;
    return [x, y] as const;
  };

  const primaryCoords = series.map((d, i) =>
    toPoint(i, metric === "latency" ? d.p95 : d.reqs),
  );
  const secondaryCoords = series.map((d, i) =>
    toPoint(i, metric === "latency" ? d.p50 : Math.round(d.reqs * 0.72)),
  );

  const linePath = (pts: readonly (readonly [number, number])[]) =>
    pts
      .map(
        ([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`,
      )
      .join(" ");

  const areaPath = (pts: readonly (readonly [number, number])[]) => {
    if (!pts.length) return "";
    const baseY = padT + plotH;
    return `${linePath(pts)} L${pts[pts.length - 1][0].toFixed(1)},${baseY.toFixed(1)} L${pts[0][0].toFixed(1)},${baseY.toFixed(1)} Z`;
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    ratio: t,
    val: Math.round(t * maxVal),
    y: padT + plotH - t * plotH,
  }));

  const labelStep = Math.max(1, Math.ceil(series.length / 5));

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-52 w-full min-w-115 select-none"
        role="img"
        aria-label={
          metric === "latency"
            ? "API p95 and p50 latency chart"
            : "API request volume chart"
        }
      >
        <defs>
          <linearGradient id="primaryAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0A84D6" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#1EA7E8" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => (
          <g key={tick.ratio}>
            <line
              x1={padL}
              y1={tick.y}
              x2={width - padR}
              y2={tick.y}
              stroke="currentColor"
              strokeOpacity="0.09"
              strokeDasharray={tick.ratio === 0 ? undefined : "3 3"}
            />
            <text
              x={padL - 8}
              y={tick.y + 3.5}
              textAnchor="end"
              className="fill-muted-foreground font-mono text-[10px]"
            >
              {metric === "latency" ? `${tick.val}` : `${tick.val}k`}
            </text>
          </g>
        ))}

        <path d={areaPath(primaryCoords)} fill="url(#primaryAreaGrad)" />
        <path
          d={linePath(secondaryCoords)}
          fill="none"
          stroke="#5BB5F5"
          strokeWidth="1.75"
          strokeDasharray="4 3"
        />
        <path
          d={linePath(primaryCoords)}
          fill="none"
          stroke="#0A84D6"
          strokeWidth="2.25"
        />

        {series.map((d, i) => {
          const [x, y] = primaryCoords[i];
          return (
            <g key={`${d.label}-${i}`}>
              <circle
                cx={x}
                cy={y}
                r="3.2"
                className="fill-white stroke-[#0B4F9C] dark:fill-card"
                strokeWidth="1.8"
              />
              {i % labelStep === 0 && (
                <text
                  x={x}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-muted-foreground font-mono text-[10px]"
                >
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function ApiMonitoringPage() {
  const [endpoints, setEndpoints] = React.useState<EndpointItem[]>([]);
  const [totalCount, setTotalCount] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(true);
  const [fetchError, setFetchError] = React.useState<string | null>(null);
  const [refreshTick, setRefreshTick] = React.useState(0);

  // Dynamic telemetry overview state from GET /api/monitoring/overview
  const [kpis, setKpis] = React.useState<OverviewKpis>(DEFAULT_KPIS);
  const [chartSeries, setChartSeries] = React.useState<TelemetryPoint[]>([]);
  const [incidents, setIncidents] = React.useState<IncidentItem[]>([]);
  const [isOverviewLoading, setIsOverviewLoading] = React.useState(true);
  const [overviewError, setOverviewError] = React.useState<string | null>(null);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [debouncedQuery, setDebouncedQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [activeDetailId, setActiveDetailId] = React.useState<string | null>(
    null,
  );
  const [chartMetric, setChartMetric] = React.useState<"latency" | "requests">(
    "latency",
  );

  // Add API modal state
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [method, setMethod] = React.useState<HttpMethod>("GET");
  const [path, setPath] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [service, setService] = React.useState("");
  const [client, setClient] = React.useState("");
  const [environment, setEnvironment] = React.useState<
    "Production" | "Staging"
  >("Production");
  const [status, setStatus] = React.useState<Status>("operational");
  const [activity, setActivity] = React.useState<ActivityState>("active");
  const [latencyInput, setLatencyInput] = React.useState("120");
  const [description, setDescription] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch KPIs, chart series, and incidents from GET /api/monitoring/overview
  React.useEffect(() => {
    const controller = new AbortController();

    async function loadOverview() {
      setIsOverviewLoading(true);
      setOverviewError(null);

      try {
        const res = await fetch("/api/monitoring/overview", {
          signal: controller.signal,
          cache: "no-store",
        });
        const data: OverviewResponse & { error?: string } = await res.json();

        if (!res.ok) {
          throw new Error(
            data.error || "Failed to load telemetry overview.",
          );
        }

        setKpis({
          uptimeValue: data.kpis?.uptimeValue ?? DEFAULT_KPIS.uptimeValue,
          uptimeHint: data.kpis?.uptimeHint ?? DEFAULT_KPIS.uptimeHint,
          avgLatencyValue:
            data.kpis?.avgLatencyValue ?? DEFAULT_KPIS.avgLatencyValue,
          avgLatencyHint:
            data.kpis?.avgLatencyHint ?? DEFAULT_KPIS.avgLatencyHint,
          requestsValue:
            data.kpis?.requestsValue ?? DEFAULT_KPIS.requestsValue,
          requestsHint: data.kpis?.requestsHint ?? DEFAULT_KPIS.requestsHint,
          errorRateValue:
            data.kpis?.errorRateValue ?? DEFAULT_KPIS.errorRateValue,
          errorRateHint:
            data.kpis?.errorRateHint ?? DEFAULT_KPIS.errorRateHint,
        });
        setChartSeries(
          Array.isArray(data.chartSeries) ? data.chartSeries : [],
        );
        setIncidents(Array.isArray(data.incidents) ? data.incidents : []);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setOverviewError(
          err instanceof Error
            ? err.message
            : "Failed to load telemetry overview.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsOverviewLoading(false);
        }
      }
    }

    loadOverview();
    return () => controller.abort();
  }, [refreshTick]);

  // Fetch paginated endpoints from GET /api/endpoints
  React.useEffect(() => {
    const controller = new AbortController();

    async function loadEndpoints() {
      setIsLoading(true);
      setFetchError(null);

      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: String(PAGE_SIZE),
        });
        if (debouncedQuery) {
          params.set("q", debouncedQuery);
        }

        const res = await fetch(`/api/endpoints?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load monitored endpoints.");
        }

        const items: EndpointItem[] = Array.isArray(data.items)
          ? data.items
          : [];
        const nextTotalPages = Math.max(
          1,
          Number(data.pagination?.totalPages ?? 1),
        );

        setEndpoints(items);
        setTotalCount(Number(data.pagination?.total ?? items.length));
        setTotalPages(nextTotalPages);

        if (page > nextTotalPages) {
          setPage(nextTotalPages);
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setFetchError(
          err instanceof Error ? err.message : "Failed to load endpoints.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadEndpoints();
    return () => controller.abort();
  }, [page, debouncedQuery, refreshTick]);

  const stats = React.useMemo(
    () => [
      {
        label: "Uptime (30d)",
        value: kpis.uptimeValue,
        hint: kpis.uptimeHint,
        icon: Server,
      },
      {
        label: "Avg. Latency",
        value: kpis.avgLatencyValue,
        hint: kpis.avgLatencyHint,
        icon: Clock,
      },
      {
        label: "Requests (24h)",
        value: kpis.requestsValue,
        hint: kpis.requestsHint,
        icon: Activity,
      },
      {
        label: "Error Rate",
        value: kpis.errorRateValue,
        hint: kpis.errorRateHint,
        icon: Gauge,
      },
    ],
    [kpis],
  );

  const safePage = Math.min(page, totalPages);
  const selectedDetail =
    endpoints.find((ep) => ep.id === activeDetailId) ?? null;

  const toggleActivity = (id: string) => {
    setEndpoints((prev) =>
      prev.map((ep) =>
        ep.id === id
          ? { ...ep, activity: ep.activity === "active" ? "idle" : "active" }
          : ep,
      ),
    );
  };

  const resetForm = () => {
    setTitle("");
    setMethod("GET");
    setPath("");
    setUrl("");
    setService("");
    setClient("");
    setEnvironment("Production");
    setStatus("operational");
    setActivity("active");
    setLatencyInput("120");
    setDescription("");
    setFormError(null);
    setIsSubmitting(false);
  };

  const validateForm = (): string | null => {
    const cleanTitle = title.trim();
    const cleanPath = path.trim();
    const cleanUrl = url.trim();
    const cleanService = service.trim();
    const cleanClient = client.trim();

    if (!cleanTitle) {
      return "Please enter an API title.";
    }
    if (!cleanClient) {
      return "Please enter a client name.";
    }
    if (!cleanPath) {
      return "Please enter an endpoint path.";
    }
    if (!cleanPath.startsWith("/") || /\s/.test(cleanPath)) {
      return "Endpoint path must start with '/' and cannot contain spaces.";
    }
    if (cleanUrl && !isValidOptionalUrl(cleanUrl)) {
      return "Base URL must be a valid http:// or https:// URL.";
    }
    if (!cleanService) {
      return "Please enter a service name.";
    }

    if (status !== "down") {
      const numericLatency = Number(latencyInput);
      if (
        !latencyInput.trim() ||
        Number.isNaN(numericLatency) ||
        !Number.isFinite(numericLatency) ||
        numericLatency < 1
      ) {
        return "Latency must be a valid number greater than or equal to 1 ms.";
      }
    }

    return null;
  };

  const handleAddApi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationMessage = validateForm();
    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/endpoints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          client: client.trim(),
          method,
          path: path.trim(),
          url: url.trim() || undefined,
          service: service.trim(),
          environment,
          activity,
          status,
          latencyMs:
            status === "down" ? null : Math.round(Number(latencyInput)),
          description: description.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to register endpoint.");
      }

      setIsAddOpen(false);
      resetForm();

      if (page === 1) {
        setRefreshTick((t) => t + 1);
      } else {
        setPage(1);
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Failed to register endpoint. Please try again.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title + Top Action Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
            API Monitoring
          </h1>
          <p className="text-sm text-muted-foreground">
            Live health, latency, client assignments, and incidents across your
            integrations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            className="inline-flex items-center gap-2 rounded-full border border-[#CFEAFB] bg-white px-3 py-1.5 text-xs font-medium text-[#0B4F9C] transition-colors hover:bg-[#F2F9FE] dark:border-border dark:bg-card dark:text-foreground"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#1EA7E8] opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-[#1EA7E8]" />
            </span>
            {isLoading || isOverviewLoading
              ? "Syncing..."
              : "Live · click to refresh"}
          </button>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setIsAddOpen(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4F9C]"
          >
            <Plus className="size-4" />
            Add API
          </button>
        </div>
      </div>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className={`p-5 transition-all hover:-translate-y-0.5 hover:border-[#5BB5F5] hover:shadow-md hover:shadow-[#0A84D6]/10 ${card}`}
          >
            <div className="flex size-10 items-center justify-center rounded-lg bg-linear-to-br from-[#0B4F9C] to-[#1EA7E8] text-white shadow-sm">
              <s.icon className="size-5" />
            </div>
            {isOverviewLoading ? (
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

      {/* Chart + Incidents */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section className={`lg:col-span-3 ${card}`}>
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
            <div>
              <h2 className="text-base font-semibold">
                {chartMetric === "latency"
                  ? "Latency Telemetry"
                  : "Request Throughput"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {chartMetric === "latency"
                  ? "Solid: p95 (ms) · Dashed: p50 baseline"
                  : "Solid: Total volume (k) · Dashed: Baseline"}
              </p>
            </div>

            <div className="flex rounded-lg border border-[#CFEAFB] bg-[#F2F9FE] p-0.5 text-xs dark:border-border dark:bg-muted">
              <button
                type="button"
                onClick={() => setChartMetric("latency")}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  chartMetric === "latency"
                    ? "bg-white text-[#0B4F9C] shadow-xs dark:bg-background dark:text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Latency
              </button>
              <button
                type="button"
                onClick={() => setChartMetric("requests")}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  chartMetric === "requests"
                    ? "bg-white text-[#0B4F9C] shadow-xs dark:bg-background dark:text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Requests
              </button>
            </div>
          </header>

          <div className="px-4 py-3">
            <TelemetryChart
              metric={chartMetric}
              series={chartSeries}
              isLoading={isOverviewLoading}
            />
          </div>
        </section>

        <section className={`lg:col-span-2 ${card}`}>
          <header className="border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
            <h2 className="text-base font-semibold">Recent Incidents</h2>
            <p className="text-xs text-muted-foreground">
              Latest events affecting your APIs
            </p>
          </header>
          {isOverviewLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={`inc-skel-${idx}`}
                  className="h-12 animate-pulse rounded-lg bg-[#F2F9FE] dark:bg-muted/60"
                />
              ))}
            </div>
          ) : overviewError ? (
            <div className="px-5 py-8 text-center text-xs text-red-600 dark:text-red-400">
              {overviewError}
            </div>
          ) : incidents.length === 0 ? (
            <div className="px-5 py-10 text-center text-xs text-muted-foreground">
              No recent incidents recorded.
            </div>
          ) : (
            <ul className="divide-y divide-[#E8F5FE] dark:divide-border">
              {incidents.map((i) => (
                <li key={i.id} className="flex items-start gap-3 px-5 py-4">
                  <span
                    className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${
                      i.tone === "ok"
                        ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
                        : i.tone === "warn"
                          ? "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
                          : "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400"
                    }`}
                  >
                    {i.tone === "ok" ? (
                      <CheckCircle2 className="size-4" />
                    ) : (
                      <AlertTriangle className="size-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{i.title}</p>
                    <p className="text-xs text-muted-foreground">{i.time}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#E8F5FE] px-2 py-0.5 text-[11px] font-medium text-[#0A6AC0] dark:bg-sky-500/15 dark:text-sky-300">
                    {i.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Bottom Endpoints Table */}
      <section className={card}>
        <header className="flex flex-col gap-3 border-b border-[#E8F5FE] px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-border">
          <div>
            <h2 className="text-base font-semibold">Monitored Endpoints</h2>
            <p className="text-xs text-muted-foreground">
              Showing up to {PAGE_SIZE} endpoints per page · click any row to
              open full details
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search path, URL, client, service..."
              aria-label="Search API endpoints"
              className="h-8 w-full rounded-lg border border-[#CFEAFB] bg-[#F2F9FE]/70 pr-3 pl-8 text-xs text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:bg-background dark:border-border dark:bg-muted/40"
            />
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-175 text-sm">
            <thead>
              <tr className="border-b border-[#E8F5FE] text-left text-[11px] uppercase tracking-wider text-muted-foreground dark:border-border">
                <th className="py-3 pl-5 pr-3 font-medium">Endpoint</th>
                <th className="px-3 py-3 font-medium">Client</th>
                <th className="px-3 py-3 font-medium">Mode</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 font-medium">Latency</th>
                <th className="px-3 py-3 font-medium">Trend (12h)</th>
                <th className="py-3 pl-3 pr-5 text-right font-medium">
                  Uptime
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8F5FE] dark:divide-border">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-xs text-muted-foreground"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="size-4 animate-spin text-[#0A84D6]" />
                      Loading monitored endpoints...
                    </span>
                  </td>
                </tr>
              ) : fetchError ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-xs text-red-600 dark:text-red-400"
                  >
                    {fetchError}
                  </td>
                </tr>
              ) : endpoints.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-xs text-muted-foreground"
                  >
                    {debouncedQuery
                      ? `No endpoints match "${debouncedQuery}".`
                      : "No monitored endpoints yet. Click Add API to register one."}
                  </td>
                </tr>
              ) : (
                endpoints.map((e) => {
                  const st = statusStyle[e.status];

                  return (
                    <tr
                      key={e.id}
                      onClick={() => setActiveDetailId(e.id)}
                      className="cursor-pointer transition-colors hover:bg-[#F2F9FE] dark:hover:bg-muted/40"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${methodStyle[e.method]}`}
                          >
                            {e.method}
                          </span>
                          <span className="font-mono text-[13px] font-medium">
                            {e.path}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {e.title} · {e.service}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/90">
                          <Building2 className="size-3.5 text-[#0A84D6]" />
                          {e.client}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            e.activity === "active"
                              ? "border-sky-200 bg-[#E8F5FE] text-[#0A6AC0] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300"
                              : "border-slate-200 bg-slate-100 text-slate-600 dark:border-border dark:bg-muted dark:text-muted-foreground"
                          }`}
                        >
                          {e.activity}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${st.cls}`}
                        >
                          <span className={`size-1.5 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 font-medium tabular-nums">
                        {e.latencyMs !== null ? `${e.latencyMs} ms` : "—"}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex h-6 items-end gap-0.5">
                          {e.bars.map((h, i) => (
                            <span
                              key={i}
                              className={`w-1 rounded-sm ${
                                e.status === "down"
                                  ? "bg-red-400"
                                  : e.status === "degraded"
                                    ? "bg-amber-400"
                                    : "bg-[#5BB5F5]"
                              }`}
                              style={{ height: `${h}%` }}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right tabular-nums text-muted-foreground">
                        {e.uptime}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8F5FE] bg-[#F2F9FE]/40 px-5 py-3 text-xs text-muted-foreground dark:border-border dark:bg-muted/20">
          <span className="tabular-nums">
            Showing{" "}
            <strong className="text-foreground">
              {totalCount === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
            </strong>
            –
            <strong className="text-foreground">
              {Math.min(safePage * PAGE_SIZE, totalCount)}
            </strong>{" "}
            of <strong className="text-foreground">{totalCount}</strong>{" "}
            endpoints
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1 || isLoading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#CFEAFB] bg-white px-2.5 font-medium text-foreground transition-colors hover:bg-[#F2F9FE] disabled:pointer-events-none disabled:opacity-40 dark:border-border dark:bg-card"
            >
              <ChevronLeft className="size-3.5" />
              Prev
            </button>
            <span className="px-2 font-mono text-[11px] tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages || isLoading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#CFEAFB] bg-white px-2.5 font-medium text-foreground transition-colors hover:bg-[#F2F9FE] disabled:pointer-events-none disabled:opacity-40 dark:border-border dark:bg-card"
            >
              Next
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Endpoint Details Modal */}
      <Modal
        open={Boolean(selectedDetail)}
        onClose={() => setActiveDetailId(null)}
        title={selectedDetail?.title ?? "Endpoint Details"}
        description={
          selectedDetail
            ? `${selectedDetail.method} ${selectedDetail.path} · ${selectedDetail.environment}`
            : undefined
        }
        footer={
          selectedDetail && (
            <>
              <button
                type="button"
                onClick={() => toggleActivity(selectedDetail.id)}
                className="mr-auto h-9 rounded-lg border border-[#CFEAFB] bg-white px-3.5 text-xs font-semibold text-[#0B4F9C] transition-colors hover:bg-[#F2F9FE] dark:border-border dark:bg-card dark:text-foreground"
              >
                Set as{" "}
                {selectedDetail.activity === "active" ? "Idle" : "Active"}
              </button>
              <button
                type="button"
                onClick={() => setActiveDetailId(null)}
                className="h-9 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
              >
                Close
              </button>
            </>
          )
        }
      >
        {selectedDetail && (
          <div className="space-y-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Description
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {selectedDetail.description}
              </p>
            </div>

            {selectedDetail.url && (
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Base URL
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-[#0A6AC0] dark:text-sky-300">
                  <Globe className="size-3.5 shrink-0" />
                  {selectedDetail.url}
                </p>
              </div>
            )}

            <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[#E8F5FE] bg-[#F2F9FE]/60 p-3.5 text-xs dark:border-border dark:bg-muted/30">
              <div>
                <dt className="text-muted-foreground">Client Name</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {selectedDetail.client}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Service</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {selectedDetail.service}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Activity State</dt>
                <dd className="mt-0.5 font-mono font-semibold uppercase text-[#0A84D6]">
                  {selectedDetail.activity}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Health Status</dt>
                <dd className="mt-0.5 font-semibold capitalize text-foreground">
                  {statusStyle[selectedDetail.status].label}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Latency / Uptime</dt>
                <dd className="mt-0.5 font-mono text-foreground tabular-nums">
                  {selectedDetail.latencyMs !== null
                    ? `${selectedDetail.latencyMs} ms`
                    : "—"}{" "}
                  · {selectedDetail.uptime}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Created On</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1 font-mono text-foreground tabular-nums">
                  <Calendar className="size-3 text-[#0A84D6]" />
                  {selectedDetail.createdOn}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Add API Modal */}
      <Modal
        open={isAddOpen}
        onClose={() => {
          if (!isSubmitting) setIsAddOpen(false);
        }}
        title="Add API Endpoint"
        description="Register an endpoint and assign it to a client for health and latency monitoring."
        footer={
          <>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setIsAddOpen(false)}
              className="h-9 rounded-lg border border-[#CFEAFB] bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 dark:border-border"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="add-api-form"
              disabled={isSubmitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C] disabled:pointer-events-none disabled:opacity-70"
            >
              {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
              {isSubmitting ? "Saving..." : "Save Endpoint"}
            </button>
          </>
        }
      >
        <form
          id="add-api-form"
          noValidate
          onSubmit={handleAddApi}
          className="space-y-4"
        >
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
            >
              {formError}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                API Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={isSubmitting}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g. Invoice Settlement API"
                className={`${inputCls} disabled:opacity-60`}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Client <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={isSubmitting}
                value={client}
                onChange={(e) => {
                  setClient(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g. Northstar Commerce"
                className={`${inputCls} disabled:opacity-60`}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Method</label>
              <Select
                disabled={isSubmitting}
                value={method}
                onValueChange={(val) => setMethod(val as HttpMethod)}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                  <SelectItem value="PATCH">PATCH</SelectItem>
                  <SelectItem value="DELETE">DELETE</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">
                Endpoint Path <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={isSubmitting}
                value={path}
                onChange={(e) => {
                  setPath(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="/v2/invoices/sync"
                className={`${inputCls} font-mono disabled:opacity-60`}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Base URL{" "}
              <span className="text-[11px] font-normal text-muted-foreground">
                (optional)
              </span>
            </label>
            <input
              type="url"
              disabled={isSubmitting}
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="https://api.example.com"
              className={`${inputCls} font-mono disabled:opacity-60`}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Service <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={isSubmitting}
                value={service}
                onChange={(e) => {
                  setService(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g. Billing Engine"
                className={`${inputCls} disabled:opacity-60`}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Environment
              </label>
              <Select
                disabled={isSubmitting}
                value={environment}
                onValueChange={(val) =>
                  setEnvironment(val as "Production" | "Staging")
                }
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Production">Production</SelectItem>
                  <SelectItem value="Staging">Staging</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Mode</label>
              <Select
                disabled={isSubmitting}
                value={activity}
                onValueChange={(val) => setActivity(val as ActivityState)}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="idle">Idle</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Status</label>
              <Select
                disabled={isSubmitting}
                value={status}
                onValueChange={(val) => {
                  setStatus(val as Status);
                  if (formError) setFormError(null);
                }}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="operational">Operational</SelectItem>
                  <SelectItem value="degraded">Degraded</SelectItem>
                  <SelectItem value="down">Down</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Latency (ms)
              </label>
              <input
                type="number"
                min={1}
                disabled={isSubmitting || status === "down"}
                value={status === "down" ? "" : latencyInput}
                onChange={(e) => {
                  setLatencyInput(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder={status === "down" ? "N/A" : "120"}
                className={`${inputCls} disabled:opacity-50`}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Description
            </label>
            <textarea
              rows={3}
              disabled={isSubmitting}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this API endpoint does, payload expectations, or client SLA notes..."
              className="w-full rounded-lg border border-[#CFEAFB] bg-background p-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 disabled:opacity-60 dark:border-border"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}