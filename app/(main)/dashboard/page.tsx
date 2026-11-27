"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileText,
  KeyRound,
  Server,
  Webhook,
} from "lucide-react";



/*
  Palette: deep #0B4F9C · bright #0A84D6 · sky #1EA7E8 · light #5BB5F5
           tint #CFEAFB · pale #E8F5FE · canvas #F2F9FE
*/

const stats = [
  {
    label: "Active Endpoints",
    value: "24",
    hint: "99.97% 30d uptime",
    icon: Server,
    color: "from-[#0B4F9C] to-[#0A84D6]",
  },
  {
    label: "Requests (24h)",
    value: "2.41M",
    hint: "+6.2% vs yesterday",
    icon: Activity,
    color: "from-[#0A84D6] to-[#1EA7E8]",
  },
  {
    label: "Webhook Deliveries",
    value: "99.8%",
    hint: "0 dead-letter spikes",
    icon: Webhook,
    color: "from-[#1EA7E8] to-[#5BB5F5]",
  },
  {
    label: "API Specs & Docs",
    value: "12",
    hint: "Schema v2.14 active",
    icon: FileText,
    color: "from-[#0A6AC0] to-[#1EA7E8]",
  },
];

const integrations = [
  {
    title: "Payment Authorization Gateway",
    method: "POST",
    path: "/v2/payments",
    client: "Northstar Commerce",
    latency: "812 ms",
    status: "Degraded",
  },
  {
    title: "Customer Directory Sync",
    method: "GET",
    path: "/v2/customers",
    client: "Atlas Retail Group",
    latency: "96 ms",
    status: "Operational",
  },
  {
    title: "Outbound Webhook Dispatcher",
    method: "POST",
    path: "/v2/webhooks/deliver",
    client: "Vanguard Logistics",
    latency: "148 ms",
    status: "Operational",
  },
];

const webhookQueues = [
  {
    title: "payment.settled",
    delivered: 88,
    window: "Last 1h",
    urgent: false,
  },
  {
    title: "order.dispatched",
    delivered: 96,
    window: "Last 1h",
    urgent: false,
  },
  {
    title: "invoice.retry_queue",
    delivered: 64,
    window: "Alert > 800ms",
    urgent: true,
  },
];

const specs = [
  {
    name: "openapi-v2.14.json",
    meta: "OpenAPI Spec · 418 KB",
    time: "2h ago",
  },
  {
    name: "webhook-signing-guide.md",
    meta: "Integration Guide · 64 KB",
    time: "Yesterday",
  },
  {
    name: "rate-limits-matrix.pdf",
    meta: "Reference · 1.1 MB",
    time: "3 days ago",
  },
];

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";
const link = "text-sm font-medium text-[#0A84D6] hover:underline";

export default function DashboardPage() {
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 350);
    return () => clearTimeout(timer);
  }, []);


  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B4F9C] via-[#0A6AC0] to-[#1EA7E8] p-6 text-white shadow-lg shadow-[#0A84D6]/20 md:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 size-72 rounded-full bg-[#5BB5F5]/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-40 size-60 rounded-full bg-white/15 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-widest text-[#CFEAFB]">
              Integration Portal
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">
              Developer Console
            </h1>
            <p className="max-w-lg text-sm text-[#E8F5FE]/90">
              <span className="font-semibold text-white">1 endpoint</span> shows
              elevated latency on{" "}
              <code className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-xs text-white">
                POST /v2/payments
              </code>{" "}
              and{" "}
              <span className="font-semibold text-white">24 integrations</span>{" "}
              are currently tracked.
            </p>
          </div>
          <div className="flex gap-3">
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
            <p className="mt-4 text-3xl font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
              {s.value}
            </p>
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
            {integrations.map((item) => (
              <li
                key={item.path}
                className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[#F2F9FE] dark:hover:bg-muted/40"
              >
                <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0B4F9C] dark:bg-[#0A84D6]/15 dark:text-[#8FD3FA]">
                  <span className="font-mono text-xs font-bold leading-none">
                    {item.method}
                  </span>
                  <span className="mt-1 font-mono text-[10px] text-muted-foreground">
                    {item.latency}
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
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                    item.status === "Operational"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                      : "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
                  }`}
                >
                  {item.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Webhook delivery health */}
        <section className={`lg:col-span-2 ${card}`}>
          <header className="flex items-center justify-between border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
            <div>
              <h2 className="text-base font-semibold">Webhook Queues</h2>
              <p className="text-xs text-muted-foreground">
                200 OK delivery rate per event topic
              </p>
            </div>
            <Link href="/settings/webhooks" className={link}>
              Configure
            </Link>
          </header>
          <ul className="space-y-5 p-5">
            {webhookQueues.map((q) => (
              <li key={q.title} className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-mono text-sm font-medium">{q.title}</p>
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
                  {q.delivered}% delivered on first attempt
                </p>
              </li>
            ))}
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
        <ul className="grid divide-y divide-[#E8F5FE] md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-border">
          {specs.map((s) => (
            <li
              key={s.name}
              className="flex items-center gap-3 p-5 transition-colors hover:bg-[#F2F9FE] dark:hover:bg-muted/40"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0A84D6] dark:bg-sky-500/15 dark:text-sky-300">
                <FileText className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-sm font-medium">
                  {s.name}
                </p>
                <p className="text-xs text-muted-foreground">{s.meta}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="size-3" /> {s.time}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <p className="flex items-center justify-center gap-1.5 pb-2 text-xs text-muted-foreground">
        <CheckCircle2 className="size-3.5 text-[#1EA7E8]" />
        API keys, webhook signatures, and integration access logs are audited.
      </p>
    </div>
  );
}
