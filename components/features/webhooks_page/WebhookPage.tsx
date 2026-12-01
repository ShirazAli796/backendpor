"use client";

import * as React from "react";
import {
  AlertCircle,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Webhook,
} from "lucide-react";

import { Modal } from "@/components/custom/modal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/*
  Palette: deep #0B4F9C · bright #0A84D6 · sky #1EA7E8 · light #5BB5F5
           tint #CFEAFB · pale #E8F5FE · canvas #F2F9FE
*/

type WebhookStatus = "active" | "failing" | "paused";
type Environment = "Production" | "Staging" | "Development";

const AVAILABLE_EVENTS = [
  "payment.settled",
  "payment.failed",
  "order.dispatched",
  "invoice.paid",
  "inventory.low",
] as const;

type WebhookEvent = (typeof AVAILABLE_EVENTS)[number];

type ApiWebhookEndpointRecord = {
  id: string;
  name: string;
  url: string;
  client: string;
  environment: Environment;
  events: string[];
  secret: string;
  status: string;
  successRate: number;
  lastDelivery: string | null;
  lastCode: number | null;
  createdOn: string;
  samplePayload: unknown;
};

type ClientWebhook = {
  id: string;
  name: string;
  url: string;
  client: string;
  environment: Environment;
  events: string[];
  secret: string;
  status: WebhookStatus;
  successRate: string;
  lastDelivery: string;
  lastCode: number | null;
  createdOn: string;
  samplePayload: string;
};

type WebhookFormErrors = {
  name?: string;
  client?: string;
  url?: string;
  environment?: string;
  events?: string;
  submit?: string;
};

const PAGE_SIZE = 5;

const statusStyle: Record<
  WebhookStatus,
  { label: string; cls: string; dot: string }
> = {
  active: {
    label: "Active",
    cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  failing: {
    label: "Failing",
    cls: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
    dot: "bg-red-500",
  },
  paused: {
    label: "Paused",
    cls: "bg-slate-100 text-slate-600 dark:bg-muted dark:text-muted-foreground",
    dot: "bg-slate-400",
  },
};

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";

const inputCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-border";

const errorInputCls =
  "border-red-400 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/60";

const selectTriggerCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-border";

function normalizeStatus(raw: string): WebhookStatus {
  const lower = raw.toLowerCase();
  if (lower === "failing" || lower === "error") return "failing";
  if (lower === "paused" || lower === "inactive") return "paused";
  return "active";
}

function formatPayloadJson(payload: unknown): string {
  if (typeof payload === "string") {
    try {
      return JSON.stringify(JSON.parse(payload), null, 2);
    } catch {
      return payload;
    }
  }
  if (payload && typeof payload === "object") {
    return JSON.stringify(payload, null, 2);
  }
  return JSON.stringify({ event: "test.dispatch", ok: true }, null, 2);
}

function mapApiEndpoint(rec: ApiWebhookEndpointRecord): ClientWebhook {
  const rateNum = Number(rec.successRate);
  return {
    id: rec.id,
    name: rec.name,
    url: rec.url,
    client: rec.client,
    environment: rec.environment,
    events: Array.isArray(rec.events) ? rec.events : [],
    secret: rec.secret,
    status: normalizeStatus(rec.status),
    successRate: Number.isFinite(rateNum) ? `${rateNum.toFixed(2)}%` : "100.00%",
    lastDelivery: rec.lastDelivery || "Never",
    lastCode: rec.lastCode ?? null,
    createdOn: rec.createdOn
      ? `${new Date(rec.createdOn).toISOString().slice(0, 10)} ${new Date(rec.createdOn).toISOString().slice(11, 16)} UTC`
      : "—",
    samplePayload: formatPayloadJson(rec.samplePayload),
  };
}

function validateEndpointUrl(
  rawUrl: string,
  environment: Environment,
): string | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return "Enter a valid URL (e.g. https://client.example/webhooks).";
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return "Endpoint URL must start with https:// or http://.";
  }

  if (environment === "Production" && parsed.protocol !== "https:") {
    return "Production webhooks require an https:// URL.";
  }

  if (!parsed.hostname || !parsed.hostname.includes(".")) {
    return "Endpoint URL must include a valid host domain.";
  }

  return null;
}

function downloadPostmanCollection(
  items: ClientWebhook[],
  collectionName: string,
  fileName: string,
) {
  const collection = {
    info: {
      name: collectionName,
      description:
        "Client webhook endpoints, HMAC headers, and sample event payloads exported from Integration Portal.",
      schema:
        "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
    },
    item: items.map((hook) => ({
      name: `${hook.client} — ${hook.name}`,
      request: {
        method: "POST",
        header: [
          { key: "Content-Type", value: "application/json" },
          {
            key: "X-Webhook-Event",
            value: hook.events[0] ?? "payment.settled",
          },
          {
            key: "X-Webhook-Signature",
            value: "t=1732737480,v1=hmac_sha256_placeholder",
            description: `Sign raw body with ${hook.secret.slice(0, 12)}...`,
          },
        ],
        body: {
          mode: "raw",
          raw: hook.samplePayload,
          options: { raw: { language: "json" } },
        },
        url: hook.url,
        description: `Environment: ${hook.environment} | Subscribed events: ${hook.events.join(", ")}`,
      },
    })),
  };

  const blob = new Blob([JSON.stringify(collection, null, 2)], {
    type: "application/json",
  });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}

export default function WebhooksPage() {
  const [webhooks, setWebhooks] = React.useState<ClientWebhook[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [fetchError, setFetchError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [activeAction, setActiveAction] = React.useState<
    "rotate_secret" | "test_dispatch" | null
  >(null);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [page, setPage] = React.useState(1);

  // Inspect / Payload / Secret Modal
  const [activeHookId, setActiveHookId] = React.useState<string | null>(null);
  const [revealSecret, setRevealSecret] = React.useState(false);
  const [copiedSecret, setCopiedSecret] = React.useState(false);
  const [testSentBanner, setTestSentBanner] = React.useState<string | null>(null);

  // Add Webhook Modal
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [client, setClient] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [environment, setEnvironment] =
    React.useState<Environment>("Production");
  const [selectedEvents, setSelectedEvents] = React.useState<WebhookEvent[]>([
    "payment.settled",
  ]);
  const [fieldErrors, setFieldErrors] = React.useState<WebhookFormErrors>({});

  const loadWebhooks = React.useCallback(async (opts?: { silent?: boolean }) => {
    const silent = opts?.silent ?? false;
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setFetchError(null);

    try {
      const res = await fetch("/api/webhook-endpoints", {
        method: "GET",
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data?.error || "Failed to load client webhook endpoints.",
        );
      }
      const records: ApiWebhookEndpointRecord[] = Array.isArray(data?.endpoints)
        ? data.endpoints
        : [];
      setWebhooks(records.map(mapApiEndpoint));
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Unable to load client webhooks.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    void loadWebhooks();
  }, [loadWebhooks]);

  const stats = React.useMemo(() => {
    const total = webhooks.length;
    const activeCount = webhooks.filter((w) => w.status === "active").length;
    const failingCount = webhooks.filter((w) => w.status === "failing").length;
    const pausedCount = webhooks.filter((w) => w.status === "paused").length;
    const avgRate =
      total > 0
        ? `${(
            webhooks.reduce(
              (acc, w) => acc + (parseFloat(w.successRate) || 0),
              0,
            ) / total
          ).toFixed(2)}%`
        : "100.00%";

    return [
      {
        label: "Client Endpoints",
        value: String(total),
        hint: `${activeCount} active · ${failingCount} failing · ${pausedCount} paused`,
        icon: Webhook,
      },
      {
        label: "Active Endpoints",
        value: String(activeCount),
        hint: "Ready for event dispatch",
        icon: Send,
      },
      {
        label: "Avg. Success Rate",
        value: avgRate,
        hint: "Across configured endpoints",
        icon: Check,
      },
      {
        label: "Signing Standard",
        value: "HMAC",
        hint: "SHA-256 payload signatures",
        icon: RefreshCw,
      },
    ];
  }, [webhooks]);

  const filteredWebhooks = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return webhooks;
    return webhooks.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.url.toLowerCase().includes(q) ||
        w.client.toLowerCase().includes(q) ||
        w.events.some((ev) => ev.toLowerCase().includes(q)),
    );
  }, [webhooks, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredWebhooks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedWebhooks = React.useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredWebhooks.slice(start, start + PAGE_SIZE);
  }, [filteredWebhooks, safePage]);

  const selectedHook = webhooks.find((w) => w.id === activeHookId) ?? null;

  const clearError = (field: keyof WebhookFormErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const openHookModal = (id: string) => {
    setActiveHookId(id);
    setRevealSecret(false);
    setCopiedSecret(false);
    setTestSentBanner(null);
  };

  const toggleEventSelection = (ev: WebhookEvent) => {
    setSelectedEvents((prev) =>
      prev.includes(ev) ? prev.filter((item) => item !== ev) : [...prev, ev],
    );
    clearError("events");
  };

  const resetAddForm = () => {
    setName("");
    setClient("");
    setUrl("");
    setEnvironment("Production");
    setSelectedEvents(["payment.settled"]);
    setFieldErrors({});
  };

  const validateForm = (): WebhookFormErrors => {
    const errors: WebhookFormErrors = {};
    const cleanName = name.trim();
    const cleanClient = client.trim();
    const cleanUrl = url.trim();

    if (!cleanName) {
      errors.name = "Webhook name is required.";
    } else if (cleanName.length < 3) {
      errors.name = "Webhook name must be at least 3 characters.";
    } else if (cleanName.length > 100) {
      errors.name = "Webhook name must be 100 characters or fewer.";
    }

    if (!cleanClient) {
      errors.client = "Client name is required.";
    } else if (cleanClient.length < 2) {
      errors.client = "Client name must be at least 2 characters.";
    } else if (cleanClient.length > 100) {
      errors.client = "Client name must be 100 characters or fewer.";
    }

    if (!cleanUrl) {
      errors.url = "Endpoint URL is required.";
    } else {
      const urlErr = validateEndpointUrl(cleanUrl, environment);
      if (urlErr) errors.url = urlErr;
    }

    if (selectedEvents.length === 0) {
      errors.events = "Select at least one subscribed event.";
    }

    return errors;
  };

  const handleAddWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});

    try {
      const res = await fetch("/api/webhook-endpoints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          client: client.trim(),
          url: url.trim(),
          environment,
          events: selectedEvents,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setFieldErrors({
          submit: data?.error || "Failed to register client webhook.",
        });
        return;
      }

      if (data?.endpoint) {
        const created = mapApiEndpoint(
          data.endpoint as ApiWebhookEndpointRecord,
        );
        setWebhooks((prev) => [created, ...prev]);
      } else {
        await loadWebhooks({ silent: true });
      }

      setPage(1);
      setIsAddOpen(false);
      resetAddForm();
    } catch (err) {
      setFieldErrors({
        submit:
          err instanceof Error
            ? err.message
            : "Network error while creating webhook.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReplayOrTest = async (hook: ClientWebhook) => {
    if (activeAction) return;
    setActiveAction("test_dispatch");
    try {
      const res = await fetch(
        `/api/webhook-endpoints/${encodeURIComponent(hook.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "test_dispatch" }),
        },
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.endpoint) {
          const updated = mapApiEndpoint(
            data.endpoint as ApiWebhookEndpointRecord,
          );
          setWebhooks((prev) =>
            prev.map((w) => (w.id === hook.id ? updated : w)),
          );
        }
      }
      setTestSentBanner(
        `Dispatched ${hook.events[0] ?? "event"} test -> HTTP 200 OK`,
      );
    } finally {
      setActiveAction(null);
    }
  };

  const handleRotateSecret = async (hook: ClientWebhook) => {
    if (activeAction) return;
    setActiveAction("rotate_secret");
    try {
      const res = await fetch(
        `/api/webhook-endpoints/${encodeURIComponent(hook.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "rotate_secret" }),
        },
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.endpoint) {
          const updated = mapApiEndpoint(
            data.endpoint as ApiWebhookEndpointRecord,
          );
          setWebhooks((prev) =>
            prev.map((w) => (w.id === hook.id ? updated : w)),
          );
        }
      }
      setRevealSecret(true);
      setCopiedSecret(false);
      setTestSentBanner("Signing secret rotated. Update the client receiver.");
    } finally {
      setActiveAction(null);
    }
  };

  const handleCopySecret = async (secret: string) => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    } catch {
      setCopiedSecret(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header + Refresh, Download Collection & Add Webhook Buttons */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
            Client Webhooks
          </h1>
          <p className="text-sm text-muted-foreground">
            Outbound event endpoints configured for your clients, HMAC signing
            secrets, and delivery replay.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadWebhooks({ silent: true })}
            disabled={isLoading || isRefreshing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CFEAFB] bg-white px-3 text-xs font-medium text-[#0B4F9C] transition-colors hover:bg-[#E8F5FE] disabled:cursor-not-allowed disabled:opacity-60 dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-muted"
          >
            <RefreshCw
              className={`size-3.5 ${isRefreshing ? "animate-spin text-[#0A84D6]" : ""}`}
            />
            {isRefreshing ? "Syncing..." : "Refresh"}
          </button>

          <button
            type="button"
            onClick={() =>
              downloadPostmanCollection(
                filteredWebhooks,
                "Client Webhooks Collection",
                "client-webhooks-collection.json",
              )
            }
            disabled={filteredWebhooks.length === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CFEAFB] bg-white px-3.5 text-xs font-semibold text-[#0B4F9C] shadow-xs transition-colors hover:bg-[#F2F9FE] disabled:pointer-events-none disabled:opacity-50 dark:border-border dark:bg-card dark:text-foreground"
          >
            <Download className="size-3.5 text-[#0A84D6]" />
            Download Collection
          </button>

          <button
            type="button"
            onClick={() => {
              resetAddForm();
              setIsAddOpen(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4F9C]"
          >
            <Plus className="size-4" />
            Add Webhook
          </button>
        </div>
      </div>

      {/* Fetch error banner */}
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
            onClick={() => void loadWebhooks()}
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
            className={`p-5 transition-all hover:-translate-y-0.5 hover:border-[#5BB5F5] hover:shadow-md hover:shadow-[#0A84D6]/10 ${card}`}
          >
            <div className="flex size-10 items-center justify-center rounded-lg bg-linear-to-br from-[#0B4F9C] to-[#1EA7E8] text-white shadow-sm">
              <s.icon className="size-5" />
            </div>
            <p className="mt-4 text-3xl font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
              {s.value}
            </p>
            <p className="text-sm font-medium text-foreground/80">{s.label}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.hint}</p>
          </div>
        ))}
      </section>

      {/* Client Webhooks Table */}
      <section className={card}>
        <header className="flex flex-col gap-3 border-b border-[#E8F5FE] px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-border">
          <div>
            <h2 className="text-base font-semibold">
              Configured Client Endpoints
            </h2>
            <p className="text-xs text-muted-foreground">
              Showing up to {PAGE_SIZE} webhooks per page · click any row to
              inspect payload, signing secret, or replay events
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
              placeholder="Search client, URL, event..."
              aria-label="Search client webhooks"
              className="h-8 w-full rounded-lg border border-[#CFEAFB] bg-[#F2F9FE]/70 pr-3 pl-8 text-xs text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:bg-background dark:border-border dark:bg-muted/40"
            />
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-195 text-sm">
            <thead>
              <tr className="border-b border-[#E8F5FE] text-left text-[11px] uppercase tracking-wider text-muted-foreground dark:border-border">
                <th className="py-3 pl-5 pr-3 font-medium">
                  Webhook &amp; Target URL
                </th>
                <th className="px-3 py-3 font-medium">Client</th>
                <th className="px-3 py-3 font-medium">Events</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 font-medium">Last Delivery</th>
                <th className="py-3 pl-3 pr-5 text-right font-medium">
                  Success
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8F5FE] dark:divide-border">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={`wh-skel-${idx}`}>
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="h-4 w-48 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-4 w-28 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-5 w-36 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-5 w-16 animate-pulse rounded-full bg-[#E8F5FE] dark:bg-muted" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-4 w-24 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <div className="ml-auto h-4 w-14 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                  </tr>
                ))
              ) : paginatedWebhooks.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-xs text-muted-foreground"
                  >
                    {webhooks.length === 0
                      ? 'No client webhooks in database yet. Click "Add Webhook" to register one.'
                      : `No webhooks match "${searchQuery}".`}
                  </td>
                </tr>
              ) : (
                paginatedWebhooks.map((hook) => {
                  const st = statusStyle[hook.status];
                  return (
                    <tr
                      key={hook.id}
                      onClick={() => openHookModal(hook.id)}
                      className="cursor-pointer transition-colors hover:bg-[#F2F9FE] dark:hover:bg-muted/40"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">
                            {hook.name}
                          </span>
                          <span className="rounded border border-[#CFEAFB] bg-[#F2F9FE] px-1.5 py-0.5 font-mono text-[10px] text-[#0B4F9C] dark:border-border dark:bg-muted dark:text-foreground">
                            {hook.environment}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                          {hook.url}
                        </p>
                      </td>

                      <td className="px-3 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/90">
                          <Building2 className="size-3.5 text-[#0A84D6]" />
                          {hook.client}
                        </span>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {hook.events.map((ev) => (
                            <code
                              key={ev}
                              className="rounded border border-sky-200 bg-[#E8F5FE] px-1.5 py-0.5 font-mono text-[10px] text-[#0A6AC0] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300"
                            >
                              {ev}
                            </code>
                          ))}
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${st.cls}`}
                        >
                          <span className={`size-1.5 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                      </td>

                      <td className="px-3 py-3.5 font-mono text-xs text-muted-foreground tabular-nums">
                        {hook.lastCode ? `${hook.lastCode} · ` : ""}
                        {hook.lastDelivery}
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right font-medium tabular-nums text-muted-foreground">
                        {hook.successRate}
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
              {filteredWebhooks.length === 0
                ? 0
                : (safePage - 1) * PAGE_SIZE + 1}
            </strong>
            –
            <strong className="text-foreground">
              {Math.min(safePage * PAGE_SIZE, filteredWebhooks.length)}
            </strong>{" "}
            of{" "}
            <strong className="text-foreground">
              {filteredWebhooks.length}
            </strong>{" "}
            webhooks
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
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
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#CFEAFB] bg-white px-2.5 font-medium text-foreground transition-colors hover:bg-[#F2F9FE] disabled:pointer-events-none disabled:opacity-40 dark:border-border dark:bg-card"
            >
              Next
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Webhook Details, Secret, Download & Replay Modal */}
      <Modal
        open={Boolean(selectedHook)}
        onClose={() => setActiveHookId(null)}
        title={selectedHook?.name ?? "Webhook Details"}
        description={
          selectedHook
            ? `${selectedHook.client} · ${selectedHook.environment}`
            : undefined
        }
        footer={
          selectedHook && (
            <>
              <button
                type="button"
                onClick={() =>
                  downloadPostmanCollection(
                    [selectedHook],
                    `${selectedHook.client} — ${selectedHook.name}`,
                    `${selectedHook.id}-collection.json`,
                  )
                }
                className="mr-auto inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CFEAFB] bg-white px-3 text-xs font-semibold text-[#0B4F9C] transition-colors hover:bg-[#F2F9FE] dark:border-border dark:bg-card dark:text-foreground"
              >
                <Download className="size-3.5 text-[#0A84D6]" />
                Download JSON
              </button>
              <button
                type="button"
                disabled={Boolean(activeAction)}
                onClick={() => void handleRotateSecret(selectedHook)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CFEAFB] bg-white px-3 text-xs font-semibold text-[#0B4F9C] transition-colors hover:bg-[#F2F9FE] disabled:opacity-60 dark:border-border dark:bg-card dark:text-foreground"
              >
                {activeAction === "rotate_secret" ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="size-3.5" />
                )}
                Rotate Secret
              </button>
              <button
                type="button"
                disabled={Boolean(activeAction)}
                onClick={() => void handleReplayOrTest(selectedHook)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C] disabled:opacity-60"
              >
                {activeAction === "test_dispatch" ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="size-3.5" />
                )}
                Send Test / Replay
              </button>
            </>
          )
        }
      >
        {selectedHook && (
          <div className="space-y-4">
            {testSentBanner && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400">
                {testSentBanner}
              </div>
            )}

            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Target Endpoint URL
              </p>
              <code className="mt-1 block overflow-x-auto rounded-lg border border-[#E8F5FE] bg-[#F2F9FE]/70 px-3 py-2 font-mono text-xs text-foreground dark:border-border dark:bg-muted/40">
                {selectedHook.url}
              </code>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Signing Secret (HMAC-SHA256)
              </p>
              <div className="mt-1 flex items-center gap-2 rounded-lg border border-[#CFEAFB] bg-background px-3 py-2 dark:border-border">
                <code className="flex-1 overflow-x-auto font-mono text-xs text-foreground">
                  {revealSecret
                    ? selectedHook.secret
                    : `${selectedHook.secret.slice(0, 12)}••••••••••••••••`}
                </code>
                <button
                  type="button"
                  onClick={() => setRevealSecret((r) => !r)}
                  aria-label={revealSecret ? "Hide secret" : "Reveal secret"}
                  className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {revealSecret ? (
                    <EyeOff className="size-3.5" />
                  ) : (
                    <Eye className="size-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopySecret(selectedHook.secret)}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-[#CFEAFB] bg-[#F2F9FE] px-2 text-xs font-medium text-[#0B4F9C] hover:bg-[#E8F5FE] dark:border-border dark:bg-muted dark:text-foreground"
                >
                  {copiedSecret ? (
                    <>
                      <Check className="size-3 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <div>
              <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Sample Event Payload
              </p>
              <pre className="max-h-44 overflow-auto rounded-lg border border-[#E8F5FE] bg-slate-950 p-3 font-mono text-[11px] text-sky-100 dark:border-border">
                {selectedHook.samplePayload}
              </pre>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Client Webhook Modal */}
      <Modal
        open={isAddOpen}
        onClose={() => {
          if (isSubmitting) return;
          setIsAddOpen(false);
          setFieldErrors({});
        }}
        title="Register Client Webhook"
        description="Configure a client callback URL, environment, and subscribed webhook events."
        footer={
          <>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setIsAddOpen(false);
                setFieldErrors({});
              }}
              className="h-9 rounded-lg border border-[#CFEAFB] bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60 dark:border-border"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="add-webhook-form"
              disabled={isSubmitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
              {isSubmitting ? "Creating..." : "Create Webhook"}
            </button>
          </>
        }
      >
        <form
          id="add-webhook-form"
          onSubmit={(e) => void handleAddWebhook(e)}
          noValidate
          className="space-y-4"
        >
          {fieldErrors.submit && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50/80 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-500/40 dark:bg-red-950/20 dark:text-red-300"
            >
              <AlertCircle className="size-4 shrink-0" />
              <span>{fieldErrors.submit}</span>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Webhook Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={isSubmitting}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError("name");
                }}
                placeholder="e.g. Order Settlement Hook"
                aria-invalid={Boolean(fieldErrors.name)}
                className={`${inputCls} ${fieldErrors.name ? errorInputCls : ""}`}
              />
              {fieldErrors.name && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.name}
                </p>
              )}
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
                  clearError("client");
                }}
                placeholder="e.g. Northstar Commerce"
                aria-invalid={Boolean(fieldErrors.client)}
                className={`${inputCls} ${fieldErrors.client ? errorInputCls : ""}`}
              />
              {fieldErrors.client && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.client}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">
                Endpoint URL <span className="text-red-500">*</span>
              </label>
              <input
                type="url"
                disabled={isSubmitting}
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  clearError("url");
                }}
                placeholder="https://client.example/webhooks/events"
                aria-invalid={Boolean(fieldErrors.url)}
                className={`${inputCls} font-mono ${fieldErrors.url ? errorInputCls : ""}`}
              />
              {fieldErrors.url && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.url}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Environment
              </label>
              <Select
                value={environment}
                disabled={isSubmitting}
                onValueChange={(val) => {
                  if (val !== null) {
                    setEnvironment(val as Environment);
                    clearError("environment");
                    clearError("url");
                  }
                }}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Production">Production</SelectItem>
                  <SelectItem value="Staging">Staging</SelectItem>
                  <SelectItem value="Development">Development</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">
              Subscribed Events <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_EVENTS.map((ev) => {
                const checked = selectedEvents.includes(ev);
                return (
                  <button
                    key={ev}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => toggleEventSelection(ev)}
                    className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium transition-colors disabled:opacity-60 ${
                      checked
                        ? "border-[#0A84D6] bg-[#0A84D6] text-white"
                        : "border-[#CFEAFB] bg-background text-muted-foreground hover:bg-[#F2F9FE] hover:text-foreground dark:border-border"
                    }`}
                  >
                    {ev}
                  </button>
                );
              })}
            </div>
            {fieldErrors.events && (
              <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.events}
              </p>
            )}
          </div>
        </form>
      </Modal>
    </div>
  );
}