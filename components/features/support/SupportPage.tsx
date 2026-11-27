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
  MessageSquare,
  Plus,
  Search,
  Server,
} from "lucide-react";

import { Modal } from "@/components/custom/modal";
import { PortalLoading } from "@/components/custom/portal-loading";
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
type TicketStatus = "open" | "in-progress" | "resolved";
type TicketCategory =
  | "API & Endpoints"
  | "Webhooks"
  | "Credentials & Auth"
  | "Rate Limits & Quotas"
  | "Cron & Workers";

type SupportTicket = {
  id: string;
  reference: string;
  subject: string;
  category: TicketCategory;
  client: string;
  priority: Priority;
  status: TicketStatus;
  endpointOrResource: string;
  createdOn: string;
  updatedAt: string;
  description: string;
  lastResponse: string;
};

const PAGE_SIZE = 5;

const stats = [
  {
    label: "Open Tickets",
    value: "3",
    hint: "1 critical · 1 high priority",
    icon: LifeBuoy,
  },
  {
    label: "First Response",
    value: "18 min",
    hint: "SLA target: < 30 min",
    icon: Clock,
  },
  {
    label: "Resolved (30d)",
    value: "42",
    hint: "98.4% within SLA",
    icon: CheckCircle2,
  },
  {
    label: "Platform Status",
    value: "99.97%",
    hint: "All core regions healthy",
    icon: Server,
  },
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

const initialTickets: SupportTicket[] = [
  {
    id: "tkt-1",
    reference: "SUP-1048",
    subject: "Elevated p95 latency on POST /v2/payments",
    category: "API & Endpoints",
    client: "Northstar Commerce",
    priority: "critical",
    status: "in-progress",
    endpointOrResource: "POST /v2/payments",
    createdOn: "2026-11-28 00:12 UTC",
    updatedAt: "6m ago",
    description:
      "Seeing intermittent 800ms–1100ms response times on live card authorizations since 00:05 UTC. Idempotency keys are preventing duplicates, but checkout timeouts are rising.",
    lastResponse:
      "Platform Engineering: Upstream gateway connection pool rebalanced; monitoring p95 recovery.",
  },
  {
    id: "tkt-2",
    reference: "SUP-1047",
    subject: "Legacy ERP SFTP bridge connection refused",
    category: "Cron & Workers",
    client: "Meridian Manufacturing",
    priority: "high",
    status: "open",
    endpointOrResource: "/jobs/erp/nightly-export",
    createdOn: "2026-11-27 23:20 UTC",
    updatedAt: "42m ago",
    description:
      "Nightly stock export job failed with ECONNREFUSED after IP allowlist update on the partner firewall.",
    lastResponse:
      "Awaiting confirmation of updated egress static IP allowlist from partner network team.",
  },
  {
    id: "tkt-3",
    reference: "SUP-1045",
    subject: "Increase burst rate limit for Black Friday sync",
    category: "Rate Limits & Quotas",
    client: "Atlas Retail Group",
    priority: "normal",
    status: "in-progress",
    endpointOrResource: "GET /v2/customers",
    createdOn: "2026-11-27 16:45 UTC",
    updatedAt: "3h ago",
    description:
      "Requesting temporary increase from 600 req/min to 2,400 req/min on the live key for seasonal catalog reconciliation.",
    lastResponse:
      "Quota review approved for Production tier; applying rate-limit override shortly.",
  },
  {
    id: "tkt-4",
    reference: "SUP-1042",
    subject: "HMAC signature mismatch on shipment webhooks",
    category: "Webhooks",
    client: "Vanguard Logistics",
    priority: "normal",
    status: "resolved",
    endpointOrResource: "POST /v2/webhooks/deliver",
    createdOn: "2026-11-26 14:10 UTC",
    updatedAt: "1d ago",
    description:
      "Webhook consumer returned 401 due to raw body JSON re-serialization before computing SHA-256 HMAC.",
    lastResponse:
      "Resolved: Partner switched to raw request buffer verification; 100% 200 OK deliveries confirmed.",
  },
  {
    id: "tkt-5",
    reference: "SUP-1039",
    subject: "Add webhooks scope to Harbor FinTech live key",
    category: "Credentials & Auth",
    client: "Harbor FinTech",
    priority: "low",
    status: "resolved",
    endpointOrResource: "sk_live_...9a12",
    createdOn: "2026-11-25 11:05 UTC",
    updatedAt: "2d ago",
    description:
      "Need guidance on rotating our existing live secret key to include the webhooks scope with zero downtime.",
    lastResponse:
      "Resolved: Issued secondary credential with webhooks scope and completed cutover.",
  },
  {
    id: "tkt-6",
    reference: "SUP-1036",
    subject: "Sandbox test fixtures reset timing",
    category: "Cron & Workers",
    client: "Atlas Retail Group",
    priority: "low",
    status: "resolved",
    endpointOrResource: "/jobs/qa/reset-fixtures",
    createdOn: "2026-11-22 09:30 UTC",
    updatedAt: "5d ago",
    description:
      "Confirming exact UTC window when Sunday staging fixtures are purged.",
    lastResponse:
      "Resolved: Scheduled every Sunday at 00:00 UTC; documented in runbook.",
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
  "in-progress": {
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
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

const selectTriggerCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

export default function SupportPage() {
  const [isLoading, setIsLoading] = React.useState(true);
  const [tickets, setTickets] = React.useState<SupportTicket[]>(initialTickets);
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
    React.useState<TicketCategory>("API & Endpoints");
  const [priority, setPriority] = React.useState<Priority>("normal");
  const [endpointOrResource, setEndpointOrResource] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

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

  const toggleTicketResolved = (id: string) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStatus: TicketStatus =
          t.status === "resolved" ? "open" : "resolved";
        return {
          ...t,
          status: nextStatus,
          updatedAt: "Just now",
        };
      }),
    );
  };

  const resetForm = () => {
    setSubject("");
    setClient("");
    setCategory("API & Endpoints");
    setPriority("normal");
    setEndpointOrResource("");
    setDescription("");
    setFormError(null);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSubject = subject.trim();
    const cleanClient = client.trim();
    const cleanResource = endpointOrResource.trim();
    const cleanDesc = description.trim();

    if (!cleanSubject || !cleanClient) {
      setFormError("Please enter both a ticket subject and client name.");
      return;
    }
    if (!cleanDesc) {
      setFormError("Please describe the issue or integration request.");
      return;
    }

    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now
      .toISOString()
      .slice(11, 16)} UTC`;

    const nextNum = 1049 + tickets.length;
    const newTicket: SupportTicket = {
      id: `tkt-${Date.now()}`,
      reference: `SUP-${nextNum}`,
      subject: cleanSubject,
      category,
      client: cleanClient,
      priority,
      status: "open",
      endpointOrResource: cleanResource || "General Workspace",
      createdOn: stamp,
      updatedAt: "Just now",
      description: cleanDesc,
      lastResponse:
        "Ticket queued for Integration Engineering triage (SLA < 30 min).",
    };

    setTickets((prev) => [newTicket, ...prev]);
    setStatusFilter("all");
    setPage(1);
    setIsCreateOpen(false);
    resetForm();
  };

  if (isLoading) {
    return <PortalLoading withShell={false} />;
  }

  return (
    <div className="space-y-8">
      {/* Header + New Ticket Button */}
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

        <button
          type="button"
          onClick={() => {
            resetForm();
            setIsCreateOpen(true);
          }}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4F9C] sm:self-auto"
        >
          <Plus className="size-4" />
          New Ticket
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
              {(["all", "open", "in-progress", "resolved"] as const).map(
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
                    {tab === "in-progress" ? "In Progress" : tab}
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
              {paginatedTickets.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-xs text-muted-foreground"
                  >
                    No support tickets match your current filter.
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
                onClick={() => toggleTicketResolved(selectedTicket.id)}
                className="mr-auto h-9 rounded-lg border border-[#CFEAFB] bg-white px-3.5 text-xs font-semibold text-[#0B4F9C] transition-colors hover:bg-[#F2F9FE] dark:border-border dark:bg-card dark:text-foreground"
              >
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
        onClose={() => setIsCreateOpen(false)}
        title="Open Support Ticket"
        description="Submit an integration issue, incident escalation, or quota request to our engineering team."
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="h-9 rounded-lg border border-[#CFEAFB] bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted dark:border-border"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="new-ticket-form"
              className="h-9 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
            >
              Submit Ticket
            </button>
          </>
        }
      >
        <form
          id="new-ticket-form"
          onSubmit={handleCreateTicket}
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

          <div>
            <label className="mb-1 block text-xs font-medium">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. 502 errors on POST /v2/webhooks/deliver"
              className={inputCls}
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Client</label>
              <input
                type="text"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="e.g. Northstar Commerce"
                className={inputCls}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Affected Endpoint / Resource
              </label>
              <input
                type="text"
                value={endpointOrResource}
                onChange={(e) => setEndpointOrResource(e.target.value)}
                placeholder="e.g. POST /v2/payments"
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Category</label>
              <Select
                value={category}
                onValueChange={(val) => {
                  if (val !== null) setCategory(val as TicketCategory);
                }}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="API & Endpoints">
                    API &amp; Endpoints
                  </SelectItem>
                  <SelectItem value="Webhooks">Webhooks</SelectItem>
                  <SelectItem value="Credentials & Auth">
                    Credentials &amp; Auth
                  </SelectItem>
                  <SelectItem value="Rate Limits & Quotas">
                    Rate Limits &amp; Quotas
                  </SelectItem>
                  <SelectItem value="Cron & Workers">
                    Cron &amp; Workers
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Priority</label>
              <Select
                value={priority}
                onValueChange={(val) => {
                  if (val !== null) setPriority(val as Priority);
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
              Description &amp; Request IDs
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include error payloads, timestamps (UTC), or correlation IDs to speed up triage..."
              className="w-full rounded-lg border border-[#CFEAFB] bg-background p-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border"
              required
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
