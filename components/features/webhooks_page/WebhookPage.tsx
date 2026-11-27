"use client"

import * as React from "react"
import {
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Webhook,
} from "lucide-react"

import { Modal } from "@/components/custom/modal"
import { PortalLoading } from "@/components/custom/portal-loading"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

/*
  Palette: deep #0B4F9C · bright #0A84D6 · sky #1EA7E8 · light #5BB5F5
           tint #CFEAFB · pale #E8F5FE · canvas #F2F9FE
*/

type WebhookStatus = "active" | "failing" | "paused"
type Environment = "Production" | "Staging"

const AVAILABLE_EVENTS = [
  "payment.settled",
  "payment.failed",
  "order.dispatched",
  "invoice.paid",
  "inventory.low",
] as const

type WebhookEvent = (typeof AVAILABLE_EVENTS)[number]

type ClientWebhook = {
  id: string
  name: string
  url: string
  client: string
  environment: Environment
  events: WebhookEvent[]
  secret: string
  status: WebhookStatus
  successRate: string
  lastDelivery: string
  lastCode: number | null
  createdOn: string
  samplePayload: string
}

const PAGE_SIZE = 5

const stats = [
  {
    label: "Client Endpoints",
    value: "8",
    hint: "6 active · 1 failing · 1 paused",
    icon: Webhook,
  },
  {
    label: "Events Dispatched (24h)",
    value: "94.6k",
    hint: "+4.8% vs yesterday",
    icon: Send,
  },
  {
    label: "Delivery Success",
    value: "99.4%",
    hint: "HTTP 2xx responses",
    icon: Check,
  },
  {
    label: "Avg. Dispatch Time",
    value: "162 ms",
    hint: "HMAC-SHA256 signed",
    icon: RefreshCw,
  },
]

const initialWebhooks: ClientWebhook[] = [
  {
    id: "wh-1",
    name: "Northstar Payment & Order Hook",
    url: "https://hooks.northstar.example/v2/events",
    client: "Northstar Commerce",
    environment: "Production",
    events: ["payment.settled", "payment.failed", "order.dispatched"],
    secret: "whsec_live_9f83c1a04e2b77d190a4",
    status: "active",
    successRate: "99.92%",
    lastDelivery: "1m ago",
    lastCode: 200,
    createdOn: "2026-08-12 09:15 UTC",
    samplePayload: JSON.stringify(
      {
        id: "evt_01J9PAYMENT882",
        type: "payment.settled",
        client: "Northstar Commerce",
        created_at: "2026-11-27T19:58:00Z",
        data: { payment_id: "pay_77419", amount_cents: 12900, currency: "USD" },
      },
      null,
      2
    ),
  },
  {
    id: "wh-2",
    name: "Vanguard Shipment Tracker",
    url: "https://api.vanguard-logistics.example/webhooks/fulfillment",
    client: "Vanguard Logistics",
    environment: "Production",
    events: ["order.dispatched", "inventory.low"],
    secret: "whsec_live_44b10e92c8d36f1a55e9",
    status: "active",
    successRate: "99.85%",
    lastDelivery: "4m ago",
    lastCode: 200,
    createdOn: "2026-07-29 13:40 UTC",
    samplePayload: JSON.stringify(
      {
        id: "evt_01J9ORDER509",
        type: "order.dispatched",
        client: "Vanguard Logistics",
        created_at: "2026-11-27T19:55:00Z",
        data: {
          order_id: "ord_90312",
          carrier: "DHL Express",
          tracking: "JD014600008912",
        },
      },
      null,
      2
    ),
  },
  {
    id: "wh-3",
    name: "Meridian ERP Billing Receiver",
    url: "https://erp-bridge.meridian.example/ingest/invoices",
    client: "Meridian Manufacturing",
    environment: "Production",
    events: ["invoice.paid", "payment.settled"],
    secret: "whsec_live_71e52a19b0c48d3e62f1",
    status: "failing",
    successRate: "94.10%",
    lastDelivery: "9m ago",
    lastCode: 502,
    createdOn: "2026-06-05 10:20 UTC",
    samplePayload: JSON.stringify(
      {
        id: "evt_01J9INV331",
        type: "invoice.paid",
        client: "Meridian Manufacturing",
        created_at: "2026-11-27T19:50:00Z",
        data: { invoice_id: "inv_4418", amount_cents: 485000, currency: "USD" },
      },
      null,
      2
    ),
  },
  {
    id: "wh-4",
    name: "Atlas Stock Alert Listener",
    url: "https://ops.atlasretail.example/api/webhooks/stock",
    client: "Atlas Retail Group",
    environment: "Production",
    events: ["inventory.low"],
    secret: "whsec_live_28d94f63a1b75c0e84d2",
    status: "active",
    successRate: "100.00%",
    lastDelivery: "24m ago",
    lastCode: 200,
    createdOn: "2026-09-14 16:00 UTC",
    samplePayload: JSON.stringify(
      {
        id: "evt_01J9STK118",
        type: "inventory.low",
        client: "Atlas Retail Group",
        created_at: "2026-11-27T19:35:00Z",
        data: { sku: "SKU-8821-BLK", remaining: 14, reorder_threshold: 25 },
      },
      null,
      2
    ),
  },
  {
    id: "wh-5",
    name: "Harbor FinTech Ledger Hook",
    url: "https://hooks.harborfintech.example/settlements",
    client: "Harbor FinTech",
    environment: "Production",
    events: ["payment.settled", "payment.failed", "invoice.paid"],
    secret: "whsec_live_60c73e81f2a94b5d13e8",
    status: "active",
    successRate: "99.97%",
    lastDelivery: "2m ago",
    lastCode: 200,
    createdOn: "2026-10-03 11:10 UTC",
    samplePayload: JSON.stringify(
      {
        id: "evt_01J9LED610",
        type: "payment.settled",
        client: "Harbor FinTech",
        created_at: "2026-11-27T19:57:00Z",
        data: { settlement_id: "stl_2091", net_cents: 89250, currency: "USD" },
      },
      null,
      2
    ),
  },
  {
    id: "wh-6",
    name: "Northstar Staging Sandbox Hook",
    url: "https://staging-hooks.northstar.example/events",
    client: "Northstar Commerce",
    environment: "Staging",
    events: ["payment.settled", "order.dispatched"],
    secret: "whsec_test_15a82c47e9b36d10f4a2",
    status: "paused",
    successRate: "98.50%",
    lastDelivery: "2h ago",
    lastCode: 200,
    createdOn: "2026-10-21 08:50 UTC",
    samplePayload: JSON.stringify(
      {
        id: "evt_01J9TEST004",
        type: "order.dispatched",
        client: "Northstar Commerce",
        created_at: "2026-11-27T17:50:00Z",
        data: { order_id: "ord_test_102", sandbox: true },
      },
      null,
      2
    ),
  },
]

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
}

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border"

const inputCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border"

const selectTriggerCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border"

function createSigningSecret(env: Environment) {
  const prefix = env === "Production" ? "whsec_live_" : "whsec_test_"
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
  let body = ""
  for (let i = 0; i < 24; i++) {
    body += chars[Math.floor(Math.random() * chars.length)]
  }
  return `${prefix}${body}`
}

function downloadPostmanCollection(
  items: ClientWebhook[],
  collectionName: string,
  fileName: string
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
          { key: "X-Webhook-Event", value: hook.events[0] ?? "payment.settled" },
          {
            key: "X-Webhook-Signature",
            value: `t=1732737480,v1=hmac_sha256_placeholder`,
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
  }

  const blob = new Blob([JSON.stringify(collection, null, 2)], {
    type: "application/json",
  })
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = objectUrl
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(objectUrl)
}

export default function WebhooksPage() {
  const [isLoading, setIsLoading] = React.useState(true)
  const [webhooks, setWebhooks] = React.useState<ClientWebhook[]>(initialWebhooks)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [page, setPage] = React.useState(1)

  // Inspect / Payload / Secret Modal
  const [activeHookId, setActiveHookId] = React.useState<string | null>(null)
  const [revealSecret, setRevealSecret] = React.useState(false)
  const [copiedSecret, setCopiedSecret] = React.useState(false)
  const [testSentBanner, setTestSentBanner] = React.useState<string | null>(null)

  // Add Webhook Modal
  const [isAddOpen, setIsAddOpen] = React.useState(false)
  const [name, setName] = React.useState("")
  const [client, setClient] = React.useState("")
  const [url, setUrl] = React.useState("")
  const [environment, setEnvironment] = React.useState<Environment>("Production")
  const [selectedEvents, setSelectedEvents] = React.useState<WebhookEvent[]>([
    "payment.settled",
  ])
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300)
    return () => clearTimeout(timer)
  }, [])

  const filteredWebhooks = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return webhooks
    return webhooks.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.url.toLowerCase().includes(q) ||
        w.client.toLowerCase().includes(q) ||
        w.events.some((ev) => ev.toLowerCase().includes(q))
    )
  }, [webhooks, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filteredWebhooks.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginatedWebhooks = React.useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filteredWebhooks.slice(start, start + PAGE_SIZE)
  }, [filteredWebhooks, safePage])

  const selectedHook = webhooks.find((w) => w.id === activeHookId) ?? null

  const openHookModal = (id: string) => {
    setActiveHookId(id)
    setRevealSecret(false)
    setCopiedSecret(false)
    setTestSentBanner(null)
  }

  const toggleEventSelection = (ev: WebhookEvent) => {
    setSelectedEvents((prev) =>
      prev.includes(ev) ? prev.filter((item) => item !== ev) : [...prev, ev]
    )
  }

  const resetAddForm = () => {
    setName("")
    setClient("")
    setUrl("")
    setEnvironment("Production")
    setSelectedEvents(["payment.settled"])
    setFormError(null)
  }

  const handleAddWebhook = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = name.trim()
    const cleanClient = client.trim()
    const cleanUrl = url.trim()

    if (!cleanName || !cleanClient) {
      setFormError("Please enter both a webhook name and client.")
      return
    }
    if (!cleanUrl.startsWith("https://") && !cleanUrl.startsWith("http://")) {
      setFormError("Webhook URL must start with https:// or http://.")
      return
    }
    if (selectedEvents.length === 0) {
      setFormError("Select at least one event to deliver to this client.")
      return
    }

    const now = new Date()
    const stamp = `${now.toISOString().slice(0, 10)} ${now
      .toISOString()
      .slice(11, 16)} UTC`

    const primaryEvent = selectedEvents[0]
    const newHook: ClientWebhook = {
      id: `wh-${Date.now()}`,
      name: cleanName,
      url: cleanUrl,
      client: cleanClient,
      environment,
      events: selectedEvents,
      secret: createSigningSecret(environment),
      status: "active",
      successRate: "100.00%",
      lastDelivery: "Never",
      lastCode: null,
      createdOn: stamp,
      samplePayload: JSON.stringify(
        {
          id: `evt_${Date.now()}`,
          type: primaryEvent,
          client: cleanClient,
          environment: environment.toLowerCase(),
          created_at: now.toISOString(),
          data: { webhook_name: cleanName, status: "test_dispatch" },
        },
        null,
        2
      ),
    }

    setWebhooks((prev) => [newHook, ...prev])
    setPage(1)
    setIsAddOpen(false)
    resetAddForm()
  }

  const handleReplayOrTest = (hook: ClientWebhook) => {
    setWebhooks((prev) =>
      prev.map((w) =>
        w.id === hook.id
          ? {
              ...w,
              status: "active",
              lastCode: 200,
              lastDelivery: "Just now",
              successRate: "99.95%",
            }
          : w
      )
    )
    setTestSentBanner(`Dispatched ${hook.events[0]} test event -> HTTP 200 OK`)
  }

  const handleRotateSecret = (hook: ClientWebhook) => {
    const nextSecret = createSigningSecret(hook.environment)
    setWebhooks((prev) =>
      prev.map((w) => (w.id === hook.id ? { ...w, secret: nextSecret } : w))
    )
    setRevealSecret(true)
    setCopiedSecret(false)
    setTestSentBanner("Signing secret rotated. Update the client receiver.")
  }

  const handleCopySecret = async (secret: string) => {
    try {
      await navigator.clipboard.writeText(secret)
      setCopiedSecret(true)
      setTimeout(() => setCopiedSecret(false), 2000)
    } catch {
      setCopiedSecret(false)
    }
  }

  if (isLoading) {
    return <PortalLoading withShell={false} />
  }

  return (
    <div className="space-y-8">
      {/* Header + Download Collection & Add Webhook Buttons */}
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
            onClick={() =>
              downloadPostmanCollection(
                filteredWebhooks,
                "Client Webhooks Collection",
                "client-webhooks-collection.json"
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
              resetAddForm()
              setIsAddOpen(true)
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4F9C]"
          >
            <Plus className="size-4" />
            Add Webhook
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
                setSearchQuery(e.target.value)
                setPage(1)
              }}
              placeholder="Search client, URL, event..."
              aria-label="Search client webhooks"
              className="h-8 w-full rounded-lg border border-[#CFEAFB] bg-[#F2F9FE]/70 pr-3 pl-8 text-xs text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:bg-background dark:border-border dark:bg-muted/40"
            />
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm">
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
              {paginatedWebhooks.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-xs text-muted-foreground"
                  >
                    No webhooks match &ldquo;{searchQuery}&rdquo;.
                  </td>
                </tr>
              ) : (
                paginatedWebhooks.map((hook) => {
                  const st = statusStyle[hook.status]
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
                  )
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
                    `${selectedHook.id}-collection.json`
                  )
                }
                className="mr-auto inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CFEAFB] bg-white px-3 text-xs font-semibold text-[#0B4F9C] transition-colors hover:bg-[#F2F9FE] dark:border-border dark:bg-card dark:text-foreground"
              >
                <Download className="size-3.5 text-[#0A84D6]" />
                Download JSON
              </button>
              <button
                type="button"
                onClick={() => handleRotateSecret(selectedHook)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CFEAFB] bg-white px-3 text-xs font-semibold text-[#0B4F9C] transition-colors hover:bg-[#F2F9FE] dark:border-border dark:bg-card dark:text-foreground"
              >
                <RefreshCw className="size-3.5" />
                Rotate Secret
              </button>
              <button
                type="button"
                onClick={() => handleReplayOrTest(selectedHook)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
              >
                <RotateCcw className="size-3.5" />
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
                  onClick={() => handleCopySecret(selectedHook.secret)}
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
        onClose={() => setIsAddOpen(false)}
        title="Register Client Webhook"
        description="Configure a client callback URL, environment, and subscribed webhook events."
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="h-9 rounded-lg border border-[#CFEAFB] bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted dark:border-border"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="add-webhook-form"
              className="h-9 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
            >
              Create Webhook
            </button>
          </>
        }
      >
        <form
          id="add-webhook-form"
          onSubmit={handleAddWebhook}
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
                Webhook Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Order Settlement Hook"
                className={inputCls}
                required
              />
            </div>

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
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">
                Endpoint URL
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://client.example/webhooks/events"
                className={`${inputCls} font-mono`}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Environment
              </label>
              <Select
                value={environment}
                onValueChange={(val) => {
                  if (val !== null) setEnvironment(val as Environment)
                }}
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

          <div>
            <label className="mb-1.5 block text-xs font-medium">
              Subscribed Events
            </label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_EVENTS.map((ev) => {
                const checked = selectedEvents.includes(ev)
                return (
                  <button
                    key={ev}
                    type="button"
                    onClick={() => toggleEventSelection(ev)}
                    className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium transition-colors ${
                      checked
                        ? "border-[#0A84D6] bg-[#0A84D6] text-white"
                        : "border-[#CFEAFB] bg-background text-muted-foreground hover:bg-[#F2F9FE] hover:text-foreground dark:border-border"
                    }`}
                  >
                    {ev}
                  </button>
                )
              })}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}