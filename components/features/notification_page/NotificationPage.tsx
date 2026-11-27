"use client";

import * as React from "react";
import {
  Activity,
  AlertTriangle,
  Building2,
  Calendar,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  KeyRound,
  Search,
  Timer,
} from "lucide-react";

import { Modal } from "@/components/custom/modal";
import { PortalLoading } from "@/components/custom/portal-loading";

/*
  Palette: deep #0B4F9C · bright #0A84D6 · sky #1EA7E8 · light #5BB5F5
           tint #CFEAFB · pale #E8F5FE · canvas #F2F9FE
*/

type EventCategory = "incident" | "recovery" | "credential" | "cron";

type PortalEvent = {
  id: string;
  title: string;
  category: EventCategory;
  client: string;
  resource: string;
  actor: string;
  timestamp: string;
  relativeTime: string;
  unread: boolean;
  summary: string;
  details: string;
};

const PAGE_SIZE = 5;

const stats = [
  {
    label: "Events (24h)",
    value: "48",
    hint: "Across 5 client workspaces",
    icon: Activity,
  },
  {
    label: "Active Incidents",
    value: "1",
    hint: "POST /v2/payments latency",
    icon: AlertTriangle,
  },
  {
    label: "Auto-Recoveries",
    value: "6",
    hint: "Mean recovery: 4m 12s",
    icon: CheckCircle2,
  },
  {
    label: "Security & Cron Audits",
    value: "19",
    hint: "100% attributed",
    icon: KeyRound,
  },
];

const initialEvents: PortalEvent[] = [
  {
    id: "evt-101",
    title: "Latency spike detected on POST /v2/payments",
    category: "incident",
    client: "Northstar Commerce",
    resource: "POST /v2/payments",
    actor: "Health Monitor (Auto)",
    timestamp: "2026-11-28 00:12 UTC",
    relativeTime: "4m ago",
    unread: true,
    summary:
      "p95 latency crossed the 800 ms SLA threshold (812 ms) for Northstar Commerce live checkout traffic.",
    details:
      "Upstream payment gateway connection pool saturated during burst traffic. Automated alert dispatched to #ops-integrations and ticket SUP-1048 opened.",
  },
  {
    id: "evt-102",
    title: "Live secret key rotated for Vanguard Webhook Signer",
    category: "credential",
    client: "Vanguard Logistics",
    resource: "sk_live_77a2...4c91",
    actor: "sheeraz@portal.dev",
    timestamp: "2026-11-27 23:45 UTC",
    relativeTime: "31m ago",
    unread: true,
    summary:
      "Scheduled 90-day credential rotation completed with zero failed webhook signatures.",
    details:
      "Previous key grace window set to 60 minutes. New HMAC-SHA256 signing secret verified with HTTP 200 OK.",
  },
  {
    id: "evt-103",
    title: "Nightly ERP Stock Export job paused after SFTP failure",
    category: "cron",
    client: "Meridian Manufacturing",
    resource: "/jobs/erp/nightly-export",
    actor: "Scheduler Guard",
    timestamp: "2026-11-27 23:20 UTC",
    relativeTime: "56m ago",
    unread: true,
    summary:
      "Cron schedule 0 2 * * * automatically paused after 3 consecutive ECONNREFUSED attempts.",
    details:
      "Target SFTP bridge refused TCP handshake on port 22. Associated with support ticket SUP-1047.",
  },
  {
    id: "evt-104",
    title: "Webhook delivery recovered for Atlas Stock Alert Listener",
    category: "recovery",
    client: "Atlas Retail Group",
    resource: "https://ops.atlasretail.example/api/webhooks/stock",
    actor: "Webhook Dispatcher",
    timestamp: "2026-11-27 21:10 UTC",
    relativeTime: "3h ago",
    unread: false,
    summary:
      "Endpoint returned HTTP 200 OK after 2 jittered retries; backlog cleared.",
    details:
      "14 queued inventory.low events drained within 1.8 seconds with 100% delivery confirmation.",
  },
  {
    id: "evt-105",
    title: "Publishable SDK key created for Storefront Checkout",
    category: "credential",
    client: "Northstar Commerce",
    resource: "pk_live_52d9...1f6e",
    actor: "nadia@portal.dev",
    timestamp: "2026-11-27 18:05 UTC",
    relativeTime: "6h ago",
    unread: false,
    summary:
      "Issued scoped publishable key (read, write) restricted to allowed storefront origins.",
    details:
      "Origin allowlist configured for checkout.northstar.example and staging.northstar.example.",
  },
  {
    id: "evt-106",
    title: "CRM Delta Snapshot Sync completed in 310 ms",
    category: "cron",
    client: "Atlas Retail Group",
    resource: "/jobs/crm/delta-sync",
    actor: "Cron Worker #02",
    timestamp: "2026-11-27 17:00 UTC",
    relativeTime: "7h ago",
    unread: false,
    summary:
      "Hourly incremental sync processed 1,420 updated customer records cleanly.",
    details:
      "0 schema validation warnings; downstream Redis cache invalidated selectively.",
  },
];

const categoryMeta: Record<
  EventCategory,
  { label: string; cls: string; icon: React.ElementType }
> = {
  incident: {
    label: "Incident",
    cls: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400",
    icon: AlertTriangle,
  },
  recovery: {
    label: "Recovery",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400",
    icon: CheckCircle2,
  },
  credential: {
    label: "Credential",
    cls: "border-sky-200 bg-[#E8F5FE] text-[#0A6AC0] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300",
    icon: KeyRound,
  },
  cron: {
    label: "Cron Job",
    cls: "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300",
    icon: Timer,
  },
};

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";

export default function NotificationsPage() {
  const [isLoading, setIsLoading] = React.useState(true);
  const [events, setEvents] = React.useState<PortalEvent[]>(initialEvents);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState<
    "all" | EventCategory
  >("all");
  const [page, setPage] = React.useState(1);
  const [activeEventId, setActiveEventId] = React.useState<string | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const filteredEvents = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      if (categoryFilter !== "all" && ev.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.client.toLowerCase().includes(q) ||
        ev.resource.toLowerCase().includes(q) ||
        ev.actor.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q)
      );
    });
  }, [events, searchQuery, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedEvents = React.useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredEvents.slice(start, start + PAGE_SIZE);
  }, [filteredEvents, safePage]);

  const unreadCount = events.filter((e) => e.unread).length;
  const selectedEvent = events.find((e) => e.id === activeEventId) ?? null;

  const openEvent = (item: PortalEvent) => {
    setActiveEventId(item.id);
    if (item.unread) {
      setEvents((prev) =>
        prev.map((e) => (e.id === item.id ? { ...e, unread: false } : e))
      );
    }
  };

  const markAllRead = () => {
    setEvents((prev) => prev.map((e) => ({ ...e, unread: false })));
  };

  if (isLoading) {
    return <PortalLoading withShell={false} />;
  }

  return (
    <div className="space-y-8">
      {/* Header + Mark All Read */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
            Activity &amp; Incident Log
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time endpoint alerts, auto-recoveries, credential rotations,
            and cron audit events.
          </p>
        </div>

        <button
          type="button"
          onClick={markAllRead}
          disabled={unreadCount === 0}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#CFEAFB] bg-white px-3.5 text-xs font-semibold text-[#0B4F9C] shadow-xs transition-colors hover:bg-[#F2F9FE] disabled:pointer-events-none disabled:opacity-50 sm:self-auto dark:border-border dark:bg-card dark:text-foreground"
        >
          <CheckCheck className="size-4 text-[#0A84D6]" />
          Mark all read ({unreadCount})
        </button>
      </div>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className={`p-5 transition-all hover:-translate-y-0.5 hover:border-[#5BB5F5] hover:shadow-md hover:shadow-[#0A84D6]/10 ${card}`}
          >
            <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#0B4F9C] to-[#1EA7E8] text-white shadow-sm">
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

      {/* Events Stream */}
      <section className={card}>
        <header className="flex flex-col gap-3 border-b border-[#E8F5FE] px-5 py-4 lg:flex-row lg:items-center lg:justify-between dark:border-border">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <h2 className="text-base font-semibold">Event Feed</h2>
              <p className="text-xs text-muted-foreground">
                Showing up to {PAGE_SIZE} events per page · click any event to
                inspect trace details
              </p>
            </div>

            <div className="flex flex-wrap rounded-lg border border-[#CFEAFB] bg-[#F2F9FE] p-0.5 text-xs dark:border-border dark:bg-muted">
              {(
                ["all", "incident", "recovery", "credential", "cron"] as const
              ).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(tab);
                    setPage(1);
                  }}
                  className={`rounded-md px-2.5 py-1 font-medium capitalize transition-colors ${
                    categoryFilter === tab
                      ? "bg-white text-[#0B4F9C] shadow-xs dark:bg-background dark:text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab === "cron" ? "Cron Jobs" : tab}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, client, actor, path..."
              aria-label="Search notifications"
              className="h-8 w-full rounded-lg border border-[#CFEAFB] bg-[#F2F9FE]/70 pr-3 pl-8 text-xs text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:bg-background dark:border-border dark:bg-muted/40"
            />
          </div>
        </header>

        <ul className="divide-y divide-[#E8F5FE] dark:divide-border">
          {paginatedEvents.length === 0 ? (
            <li className="px-5 py-10 text-center text-xs text-muted-foreground">
              No events match your current filter.
            </li>
          ) : (
            paginatedEvents.map((ev) => {
              const meta = categoryMeta[ev.category];
              const Icon = meta.icon;
              return (
                <li
                  key={ev.id}
                  onClick={() => openEvent(ev)}
                  className={`flex cursor-pointer items-start gap-4 px-5 py-4 transition-colors hover:bg-[#F2F9FE] dark:hover:bg-muted/40 ${
                    ev.unread ? "bg-[#F2F9FE]/50 dark:bg-sky-950/10" : ""
                  }`}
                >
                  <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0A84D6] dark:bg-sky-500/15 dark:text-sky-300">
                    <Icon className="size-4" />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {ev.unread && (
                        <span
                          aria-label="Unread"
                          className="size-2 shrink-0 rounded-full bg-[#0A84D6]"
                        />
                      )}
                      <p className="text-sm font-medium text-foreground">
                        {ev.title}
                      </p>
                      <span
                        className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${meta.cls}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground">{ev.summary}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1 font-medium text-foreground/80">
                        <Building2 className="size-3 text-[#0A84D6]" />
                        {ev.client}
                      </span>
                      <code className="font-mono text-[11px]">
                        {ev.resource}
                      </code>
                      <span>by {ev.actor}</span>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-muted-foreground tabular-nums">
                    <Clock className="size-3" />
                    {ev.relativeTime}
                  </span>
                </li>
              );
            })
          )}
        </ul>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8F5FE] bg-[#F2F9FE]/40 px-5 py-3 text-xs text-muted-foreground dark:border-border dark:bg-muted/20">
          <span className="tabular-nums">
            Showing{" "}
            <strong className="text-foreground">
              {filteredEvents.length === 0
                ? 0
                : (safePage - 1) * PAGE_SIZE + 1}
            </strong>
            –
            <strong className="text-foreground">
              {Math.min(safePage * PAGE_SIZE, filteredEvents.length)}
            </strong>{" "}
            of{" "}
            <strong className="text-foreground">{filteredEvents.length}</strong>{" "}
            events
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

      {/* Event Details Modal */}
      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setActiveEventId(null)}
        title={selectedEvent?.title ?? "Event Details"}
        description={
          selectedEvent
            ? `${selectedEvent.client} · ${selectedEvent.timestamp}`
            : undefined
        }
        footer={
          <button
            type="button"
            onClick={() => setActiveEventId(null)}
            className="h-9 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
          >
            Close
          </button>
        }
      >
        {selectedEvent && (
          <div className="space-y-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Diagnostic Details
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {selectedEvent.details}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[#E8F5FE] bg-[#F2F9FE]/60 p-3.5 text-xs dark:border-border dark:bg-muted/30">
              <div>
                <dt className="text-muted-foreground">Client Workspace</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {selectedEvent.client}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Resource</dt>
                <dd className="mt-0.5 font-mono text-foreground">
                  {selectedEvent.resource}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Triggered By</dt>
                <dd className="mt-0.5 text-foreground">{selectedEvent.actor}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Timestamp</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1 font-mono text-foreground tabular-nums">
                  <Calendar className="size-3 text-[#0A84D6]" />
                  {selectedEvent.timestamp}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>
    </div>
  );
}