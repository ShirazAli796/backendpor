"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  LifeBuoy,
  Loader2,
  MessageSquare,
  Plus,
  RefreshCw,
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

/*
  Palette: deep #0B4F9C · bright #0A84D6 · sky #1EA7E8 · light #5BB5F5
           tint #CFEAFB · pale #E8F5FE · canvas #F2F9FE
*/

type Priority = "low" | "normal" | "high" | "critical";
type TicketStatus = "open" | "in_progress" | "resolved";
type TicketCategory =
  | "API_ENDPOINTS"
  | "WEBHOOKS"
  | "CREDENTIALS_AUTH"
  | "RATE_LIMITS_QUOTAS"
  | "CRON_WORKERS";

type ApiSupportTicketRecord = {
  id: string;
  reference: string;
  subject: string;
  category: TicketCategory | string;
  client: string;
  priority: Priority;
  status: TicketStatus | "in-progress";
  endpointOrResource: string;
  createdOn: string;
  createdAt: string;
  updatedAt: string;
  description: string;
  lastResponse: string;
};

type SupportTicket = {
  id: string;
  reference: string;
  subject: string;
  category: string;
  categoryValue: TicketCategory;
  client: string;
  priority: Priority;
  status: TicketStatus;
  endpointOrResource: string;
  createdOn: string;
  updatedAt: string;
  description: string;
  lastResponse: string;
};

type TicketFormErrors = {
  subject?: string;
  client?: string;
  endpointOrResource?: string;
  category?: string;
  priority?: string;
  description?: string;
  submit?: string;
};

const PAGE_SIZE = 5;

const CATEGORY_OPTIONS: { value: TicketCategory; label: string }[] = [
  { value: "API_ENDPOINTS", label: "API & Endpoints" },
  { value: "WEBHOOKS", label: "Webhooks" },
  { value: "CREDENTIALS_AUTH", label: "Credentials & Auth" },
  { value: "RATE_LIMITS_QUOTAS", label: "Rate Limits & Quotas" },
  { value: "CRON_WORKERS", label: "Cron & Workers" },
];

const quickChannels = [
  {
    title: "API & Webhook Docs",
    desc: "Guides, error codes, and retry schedules",
    href: "/documents",
    icon: BookOpen,
  },
  {
    title: "Live API Health",
    desc: "Inspect real-time endpoint latency & incidents",
    href: "/api-monitoring",
    icon: Server,
  },
  {
    title: "Credentials & Scopes",
    desc: "Rotate secret keys or verify permissions",
    href: "/settings/api-keys",
    icon: MessageSquare,
  },
];

const priorityStyle: Record<Priority, { label: string; cls: string }> = {
  critical: {
    label: "Critical",
    cls: "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-400",
  },
  high: {
    label: "High",
    cls: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400",
  },
  normal: {
    label: "Normal",
    cls: "border-sky-200 bg-[#E8F5FE] text-[#0A6AC0] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300",
  },
  low: {
    label: "Low",
    cls: "border-slate-200 bg-slate-100 text-slate-600 dark:border-border dark:bg-muted dark:text-muted-foreground",
  },
};

const ticketStatusStyle: Record<
  TicketStatus,
  { label: string; cls: string; dot: string }
> = {
  open: {
    label: "Open",
    cls: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  in_progress: {
    label: "In Progress",
    cls: "bg-[#E8F5FE] text-[#0A6AC0] dark:bg-sky-500/15 dark:text-sky-300",
    dot: "bg-[#0A84D6]",
  },
  resolved: {
    label: "Resolved",
    cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
    dot: "bg-emerald-500",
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

function normalizeStatus(raw: string): TicketStatus {
  if (raw === "in-progress" || raw === "in_progress") return "in_progress";
  if (raw === "resolved") return "resolved";
  return "open";
}

function normalizeCategoryValue(raw: string): TicketCategory {
  const match = CATEGORY_OPTIONS.find(
    (c) => c.value === raw || c.label.toLowerCase() === raw.toLowerCase(),
  );
  return match ? match.value : "API_ENDPOINTS";
}

function getCategoryLabel(val: TicketCategory): string {
  return (
    CATEGORY_OPTIONS.find((c) => c.value === val)?.label ?? "API & Endpoints"
  );
}

function formatUtcDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.toISOString().slice(0, 10)} ${d.toISOString().slice(11, 16)} UTC`;
}

function formatRelative(iso?: string): string {
  if (!iso) return "Just now";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diffMins = Math.floor((Date.now() - d.getTime()) / 60_000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function mapApiTicket(rec: ApiSupportTicketRecord): SupportTicket {
  const catVal = normalizeCategoryValue(rec.category);
  return {
    id: rec.id,
    reference: rec.reference,
    subject: rec.subject,
    category: getCategoryLabel(catVal),
    categoryValue: catVal,
    client: rec.client,
    priority: rec.priority,
    status: normalizeStatus(rec.status),
    endpointOrResource: rec.endpointOrResource || "General Workspace",
    createdOn: formatUtcDate(rec.createdOn || rec.createdAt),
    updatedAt: formatRelative(rec.updatedAt || rec.createdAt),
    description: rec.description,
    lastResponse: rec.lastResponse,
  };
}

export default function SupportPage() {
  const [tickets, setTickets] = React.useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [fetchError, setFetchError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [updatingTicketId, setUpdatingTicketId] = React.useState<string | null>(
    null,
  );

  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | TicketStatus>(
    "all",
  );
  const [page, setPage] = React.useState(1);
  const [activeTicketId, setActiveTicketId] = React.useState<string | null>(
    null,
  );

  // New Ticket modal state
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [subject, setSubject] = React.useState("");
  const [client, setClient] = React.useState("");
  const [category, setCategory] =
    React.useState<TicketCategory>("API_ENDPOINTS");
  const [priority, setPriority] = React.useState<Priority>("normal");
  const [endpointOrResource, setEndpointOrResource] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<TicketFormErrors>({});

  const loadTickets = React.useCallback(async (opts?: { silent?: boolean }) => {
    const silent = opts?.silent ?? false;
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setFetchError(null);

    try {
      const res = await fetch("/api/support/tickets", {
        method: "GET",
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to load support tickets.");
      }
      const records: ApiSupportTicketRecord[] = Array.isArray(data?.tickets)
        ? data.tickets
        : [];
      setTickets(records.map(mapApiTicket));
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Unable to load support tickets.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const stats = React.useMemo(() => {
    const openOrActive = tickets.filter((t) => t.status !== "resolved").length;
    const criticalOrHigh = tickets.filter(
      (t) =>
        t.status !== "resolved" &&
        (t.priority === "critical" || t.priority === "high"),
    ).length;
    const resolvedCount = tickets.filter(
      (t) => t.status === "resolved",
    ).length;

    return [
      {
        label: "Active Tickets",
        value: String(openOrActive),
        hint: `${criticalOrHigh} high/critical priority`,
        icon: LifeBuoy,
      },
      {
        label: "First Response",
        value: "18 min",
        hint: "SLA target: < 30 min",
        icon: Clock,
      },
      {
        label: "Resolved Tickets",
        value: String(resolvedCount),
        hint: `${tickets.length} total logged`,
        icon: CheckCircle2,
      },
      {
        label: "Platform Status",
        value: "99.97%",
        hint: "All core regions healthy",
        icon: Server,
      },
    ];
  }, [tickets]);

  const filteredTickets = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.reference.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.client.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.endpointOrResource.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });
  }, [tickets, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedTickets = React.useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredTickets.slice(start, start + PAGE_SIZE);
  }, [filteredTickets, safePage]);

  const selectedTicket = tickets.find((t) => t.id === activeTicketId) ?? null;

  const clearFieldError = (field: keyof TicketFormErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const toggleTicketResolved = async (ticket: SupportTicket) => {
    if (updatingTicketId) return;
    setUpdatingTicketId(ticket.id);

    const nextStatus: TicketStatus =
      ticket.status === "resolved" ? "open" : "resolved";

    try {
      const res = await fetch(
        `/api/support/tickets/${encodeURIComponent(ticket.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        },
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.ticket) {
          const updated = mapApiTicket(data.ticket as ApiSupportTicketRecord);
          setTickets((prev) =>
            prev.map((item) => (item.id === ticket.id ? updated : item)),
          );
          return;
        }
      }

      setTickets((prev) =>
        prev.map((item) =>
          item.id === ticket.id
            ? { ...item, status: nextStatus, updatedAt: "Just now" }
            : item,
        ),
      );
    } finally {
      setUpdatingTicketId(null);
    }
  };

  const resetForm = () => {
    setSubject("");
    setClient("");
    setCategory("API_ENDPOINTS");
    setPriority("normal");
    setEndpointOrResource("");
    setDescription("");
    setFieldErrors({});
  };

  const validateForm = (): TicketFormErrors => {
    const errors: TicketFormErrors = {};
    const cleanSubject = subject.trim();
    const cleanClient = client.trim();
    const cleanResource = endpointOrResource.trim();
    const cleanDesc = description.trim();

    if (!cleanSubject) {
      errors.subject = "Ticket subject is required.";
    } else if (cleanSubject.length < 4) {
      errors.subject = "Subject must be at least 4 characters.";
    } else if (cleanSubject.length > 140) {
      errors.subject = "Subject must be 140 characters or fewer.";
    }

    if (!cleanClient) {
      errors.client = "Client name is required.";
    } else if (cleanClient.length < 2) {
      errors.client = "Client name must be at least 2 characters.";
    } else if (cleanClient.length > 100) {
      errors.client = "Client name must be 100 characters or fewer.";
    }

    if (cleanResource.length > 160) {
      errors.endpointOrResource =
        "Target resource must be 160 characters or fewer.";
    }

    if (!cleanDesc) {
      errors.description = "Issue description is required.";
    } else if (cleanDesc.length < 10) {
      errors.description = "Description must be at least 10 characters.";
    } else if (cleanDesc.length > 2000) {
      errors.description = "Description must be 2,000 characters or fewer.";
    }

    return errors;
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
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
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject.trim(),
          client: client.trim(),
          endpointOrResource:
            endpointOrResource.trim() || "General Workspace",
          category,
          priority,
          description: description.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setFieldErrors({
          submit: data?.error || "Failed to submit support ticket.",
        });
        return;
      }

      if (data?.ticket) {
        const created = mapApiTicket(data.ticket as ApiSupportTicketRecord);
        setTickets((prev) => [created, ...prev]);
      } else {
        await loadTickets({ silent: true });
      }

      setStatusFilter("all");
      setPage(1);
      setIsCreateOpen(false);
      resetForm();
    } catch (err) {
      setFieldErrors({
        submit:
          err instanceof Error
            ? err.message
            : "Network error while submitting ticket.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header + Refresh & New Ticket Buttons */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
            Integration Support
          </h1>
          <p className="text-sm text-muted-foreground">
            Open engineering tickets, escalate endpoint incidents, and request
            quota or webhook reviews.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            disabled={isLoading || isRefreshing}
            onClick={() => void loadTickets({ silent: true })}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#CFEAFB] bg-white px-3 text-xs font-medium text-[#0B4F9C] transition-colors hover:bg-[#E8F5FE] disabled:cursor-not-allowed disabled:opacity-60 dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-muted"
          >
            <RefreshCw
              className={`size-3.5 ${isRefreshing ? "animate-spin text-[#0A84D6]" : ""}`}
            />
            {isRefreshing ? "Syncing..." : "Refresh"}
          </button>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setIsCreateOpen(true);
            }}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4F9C]"
          >
            <Plus className="size-4" />
            New Ticket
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
            onClick={() => void loadTickets()}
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

      {/* Self-Service Channels */}
      <section className="grid gap-4 md:grid-cols-3">
        {quickChannels.map((ch) => (
          <Link
            key={ch.title}
            href={ch.href}
            className={`group flex items-center gap-4 p-5 transition-all hover:-translate-y-0.5 hover:border-[#5BB5F5] hover:shadow-md hover:shadow-[#0A84D6]/10 ${card}`}
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0A84D6] dark:bg-sky-500/15 dark:text-sky-300">
              <ch.icon className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold group-hover:text-[#0A84D6]">
                {ch.title}
              </p>
              <p className="text-xs text-muted-foreground">{ch.desc}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* Tickets Table */}
      <section className={card}>
        <header className="flex flex-col gap-3 border-b border-[#E8F5FE] px-5 py-4 lg:flex-row lg:items-center lg:justify-between dark:border-border">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <h2 className="text-base font-semibold">Support Tickets</h2>
              <p className="text-xs text-muted-foreground">
                Showing up to {PAGE_SIZE} tickets per page · click any row to
                view full details and engineering updates
              </p>
            </div>

            <div className="flex rounded-lg border border-[#CFEAFB] bg-[#F2F9FE] p-0.5 text-xs dark:border-border dark:bg-muted">
              {(["all", "open", "in_progress", "resolved"] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setStatusFilter(tab);
                      setPage(1);
                    }}
                    className={`rounded-md px-2.5 py-1 font-medium capitalize transition-colors ${
                      statusFilter === tab
                        ? "bg-white text-[#0B4F9C] shadow-xs dark:bg-background dark:text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab === "in_progress" ? "In Progress" : tab}
                  </button>
                ),
              )}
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
              placeholder="Search ID, subject, client, endpoint..."
              aria-label="Search support tickets"
              className="h-8 w-full rounded-lg border border-[#CFEAFB] bg-[#F2F9FE]/70 pr-3 pl-8 text-xs text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:bg-background dark:border-border dark:bg-muted/40"
            />
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-[#E8F5FE] text-left text-[11px] uppercase tracking-wider text-muted-foreground dark:border-border">
                <th className="py-3 pl-5 pr-3 font-medium">Ticket</th>
                <th className="px-3 py-3 font-medium">Client</th>
                <th className="px-3 py-3 font-medium">Category</th>
                <th className="px-3 py-3 font-medium">Priority</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="py-3 pl-3 pr-5 text-right font-medium">
                  Updated
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8F5FE] dark:divide-border">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={`tkt-skel-${idx}`}>
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="h-4 w-52 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-4 w-28 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-4 w-28 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-5 w-16 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-5 w-20 animate-pulse rounded-full bg-[#E8F5FE] dark:bg-muted" />
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <div className="ml-auto h-4 w-16 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                  </tr>
                ))
              ) : paginatedTickets.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-xs text-muted-foreground"
                  >
                    {tickets.length === 0
                      ? 'No support tickets in database yet. Click "New Ticket" to create one.'
                      : "No support tickets match your current filter."}
                  </td>
                </tr>
              ) : (
                paginatedTickets.map((t) => {
                  const pr = priorityStyle[t.priority];
                  const st = ticketStatusStyle[t.status];

                  return (
                    <tr
                      key={t.id}
                      onClick={() => setActiveTicketId(t.id)}
                      className="cursor-pointer transition-colors hover:bg-[#F2F9FE] dark:hover:bg-muted/40"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="rounded border border-[#CFEAFB] bg-[#F2F9FE] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#0B4F9C] dark:border-border dark:bg-muted dark:text-foreground">
                            {t.reference}
                          </span>
                          <span className="font-medium text-foreground">
                            {t.subject}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                          {t.endpointOrResource}
                        </p>
                      </td>

                      <td className="px-3 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/90">
                          <Building2 className="size-3.5 text-[#0A84D6]" />
                          {t.client}
                        </span>
                      </td>

                      <td className="px-3 py-3.5 text-xs text-muted-foreground">
                        {t.category}
                      </td>

                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${pr.cls}`}
                        >
                          {pr.label}
                        </span>
                      </td>

                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${st.cls}`}
                        >
                          <span className={`size-1.5 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right font-mono text-xs text-muted-foreground tabular-nums">
                        {t.updatedAt}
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
              {filteredTickets.length === 0
                ? 0
                : (safePage - 1) * PAGE_SIZE + 1}
            </strong>
            –
            <strong className="text-foreground">
              {Math.min(safePage * PAGE_SIZE, filteredTickets.length)}
            </strong>{" "}
            of{" "}
            <strong className="text-foreground">
              {filteredTickets.length}
            </strong>{" "}
            tickets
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

      {/* Ticket Details Modal */}
      <Modal
        open={Boolean(selectedTicket)}
        onClose={() => setActiveTicketId(null)}
        title={
          selectedTicket
            ? `${selectedTicket.reference} · ${selectedTicket.subject}`
            : "Ticket Details"
        }
        description={
          selectedTicket
            ? `${selectedTicket.category} · ${selectedTicket.endpointOrResource}`
            : undefined
        }
        footer={
          selectedTicket && (
            <>
              <button
                type="button"
                disabled={updatingTicketId === selectedTicket.id}
                onClick={() => void toggleTicketResolved(selectedTicket)}
                className="mr-auto inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CFEAFB] bg-white px-3.5 text-xs font-semibold text-[#0B4F9C] transition-colors hover:bg-[#F2F9FE] disabled:opacity-60 dark:border-border dark:bg-card dark:text-foreground"
              >
                {updatingTicketId === selectedTicket.id && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                {selectedTicket.status === "resolved"
                  ? "Reopen Ticket"
                  : "Mark as Resolved"}
              </button>
              <button
                type="button"
                onClick={() => setActiveTicketId(null)}
                className="h-9 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
              >
                Close
              </button>
            </>
          )
        }
      >
        {selectedTicket && (
          <div className="space-y-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Issue Description
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {selectedTicket.description}
              </p>
            </div>

            <div className="rounded-lg border border-[#CFEAFB] bg-[#F2F9FE] p-3 text-xs dark:border-border dark:bg-muted/40">
              <p className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0B4F9C] dark:text-foreground">
                <AlertCircle className="size-3.5 text-[#0A84D6]" />
                Latest Engineering Update
              </p>
              <p className="leading-relaxed text-foreground/90">
                {selectedTicket.lastResponse}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[#E8F5FE] bg-[#F2F9FE]/60 p-3.5 text-xs dark:border-border dark:bg-muted/30">
              <div>
                <dt className="text-muted-foreground">Client Name</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {selectedTicket.client}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Target Resource</dt>
                <dd className="mt-0.5 font-mono text-foreground">
                  {selectedTicket.endpointOrResource}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Priority &amp; Status</dt>
                <dd className="mt-0.5 font-mono font-semibold uppercase text-[#0A84D6]">
                  {priorityStyle[selectedTicket.priority].label} ·{" "}
                  {ticketStatusStyle[selectedTicket.status].label}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Created On</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1 font-mono text-foreground tabular-nums">
                  <Calendar className="size-3 text-[#0A84D6]" />
                  {selectedTicket.createdOn}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* New Ticket Modal */}
      <Modal
        open={isCreateOpen}
        onClose={() => {
          if (isSubmitting) return;
          setIsCreateOpen(false);
          setFieldErrors({});
        }}
        title="Open Support Ticket"
        description="Submit an integration issue, incident escalation, or quota request to our engineering team."
        footer={
          <>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setIsCreateOpen(false);
                setFieldErrors({});
              }}
              className="h-9 rounded-lg border border-[#CFEAFB] bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60 dark:border-border"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="new-ticket-form"
              disabled={isSubmitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
              {isSubmitting ? "Submitting..." : "Submit Ticket"}
            </button>
          </>
        }
      >
        <form
          id="new-ticket-form"
          onSubmit={(e) => void handleCreateTicket(e)}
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

          <div>
            <label className="mb-1 block text-xs font-medium">
              Subject <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              disabled={isSubmitting}
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                clearFieldError("subject");
              }}
              placeholder="e.g. 502 errors on POST /v2/webhooks/deliver"
              aria-invalid={Boolean(fieldErrors.subject)}
              className={`${inputCls} ${fieldErrors.subject ? errorInputCls : ""}`}
            />
            {fieldErrors.subject && (
              <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.subject}
              </p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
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
                  clearFieldError("client");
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

            <div>
              <label className="mb-1 block text-xs font-medium">
                Affected Endpoint / Resource
              </label>
              <input
                type="text"
                disabled={isSubmitting}
                value={endpointOrResource}
                onChange={(e) => {
                  setEndpointOrResource(e.target.value);
                  clearFieldError("endpointOrResource");
                }}
                placeholder="e.g. POST /v2/payments"
                aria-invalid={Boolean(fieldErrors.endpointOrResource)}
                className={`${inputCls} font-mono ${
                  fieldErrors.endpointOrResource ? errorInputCls : ""
                }`}
              />
              {fieldErrors.endpointOrResource && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.endpointOrResource}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Category</label>
              <Select
                value={category}
                disabled={isSubmitting}
                onValueChange={(val) => {
                  if (val !== null) {
                    setCategory(val as TicketCategory);
                    clearFieldError("category");
                  }
                }}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Priority</label>
              <Select
                value={priority}
                disabled={isSubmitting}
                onValueChange={(val) => {
                  if (val !== null) {
                    setPriority(val as Priority);
                    clearFieldError("priority");
                  }
                }}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Description &amp; Request IDs{" "}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              disabled={isSubmitting}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearFieldError("description");
              }}
              placeholder="Include error payloads, timestamps (UTC), or correlation IDs to speed up triage..."
              aria-invalid={Boolean(fieldErrors.description)}
              className={`w-full rounded-lg border border-[#CFEAFB] bg-background p-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-border ${
                fieldErrors.description ? errorInputCls : ""
              }`}
            />
            {fieldErrors.description && (
              <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.description}
              </p>
            )}
          </div>
        </form>
      </Modal>
    </div>
  );
}