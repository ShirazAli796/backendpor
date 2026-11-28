"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  Clock,
  Code2,
  Copy,
  Download,
  FileText,
  Terminal,
} from "lucide-react";

type DetailKind = "API" | "Cron Job" | "Guide";

type DocDetailRecord = {
  slug: string;
  kind: DetailKind;
  title: string;
  subtitle: string;
  description: string;
  clientName: string;
  createdDate: string;
  version: string;
  methodOrSchedule: string;
  endpointOrTarget: string;
  docFileName: string;
  docSize: string;
  docContent: string;
  headersOrConfig: { key: string; value: string; note: string }[];
  samplePayload: string;
};

const docRecords: Record<string, DocDetailRecord> = {
  "apis/payment-authorization-gateway": {
    slug: "apis/payment-authorization-gateway",
    kind: "API",
    title: "Payment Authorization Gateway",
    subtitle: "POST /v2/payments · Production Integration Spec",
    description:
      "Authorizes card and wallet charges, enforces idempotency keys to prevent duplicate ledger debits, and emits real-time settlement webhook events.",
    clientName: "Northstar Commerce",
    createdDate: "2026-08-14",
    version: "v2.14.0",
    methodOrSchedule: "POST",
    endpointOrTarget: "https://api.portal.internal/v2/payments",
    docFileName: "payments-v2-spec.md",
    docSize: "48.2 KB",
    docContent: `# Payment Authorization Gateway (POST /v2/payments)\n\nClient: Northstar Commerce\nCreated: 2026-08-14\nRequired Headers:\n- Authorization: Bearer <scoped_token>\n- Idempotency-Key: <uuid-v4>\n\nResponse: 201 Created with authorization_id, status, and settlement_eta.\n`,
    headersOrConfig: [
      {
        key: "Authorization",
        value: "Bearer <token>",
        note: "Requires payments:write scope",
      },
      {
        key: "Idempotency-Key",
        value: "UUID v4",
        note: "Deduplicates retries for 24 hours",
      },
      {
        key: "Content-Type",
        value: "application/json",
        note: "UTF-8 JSON payload",
      },
    ],
    samplePayload: `{
  "amount": 14900,
  "currency": "USD",
  "customer_id": "cus_northstar_8841",
  "capture": true,
  "metadata": {
    "order_ref": "ORD-2026-9912"
  }
}`,
  },
  "apis/customer-directory-sync": {
    slug: "apis/customer-directory-sync",
    kind: "API",
    title: "Customer Directory Sync",
    subtitle: "GET /v2/customers · CRM Read Endpoint",
    description:
      "Retrieves normalized customer profiles, account tiers, and billing contacts with deterministic cursor pagination.",
    clientName: "Atlas Retail Group",
    createdDate: "2026-07-02",
    version: "v2.14.0",
    methodOrSchedule: "GET",
    endpointOrTarget: "https://api.portal.internal/v2/customers",
    docFileName: "customers-sync-openapi.json",
    docSize: "84.6 KB",
    docContent: `{\n  "endpoint": "GET /v2/customers",\n  "client": "Atlas Retail Group",\n  "created": "2026-07-02",\n  "pagination": "cursor",\n  "max_limit": 200\n}\n`,
    headersOrConfig: [
      {
        key: "Authorization",
        value: "Bearer <token>",
        note: "Requires customers:read scope",
      },
      {
        key: "limit",
        value: "1–200 (default 50)",
        note: "Query parameter for page size",
      },
      {
        key: "cursor",
        value: "opaque string",
        note: "Pass next_cursor from previous response",
      },
    ],
    samplePayload: `{
  "data": [
    {
      "id": "cus_atlas_102",
      "email": "ops@atlasretail.example",
      "tier": "enterprise",
      "updated_at": "2026-11-28T14:20:00Z"
    }
  ],
  "next_cursor": "cur_01J9X8K2M4"
}`,
  },
  "apis/outbound-webhook-dispatcher": {
    slug: "apis/outbound-webhook-dispatcher",
    kind: "API",
    title: "Outbound Webhook Dispatcher",
    subtitle: "POST /v2/webhooks/deliver · Signed Event Delivery",
    description:
      "Signs outbound HMAC-SHA256 payloads and dispatches shipment updates with jittered exponential backoff.",
    clientName: "Vanguard Logistics",
    createdDate: "2026-09-19",
    version: "v2.14.0",
    methodOrSchedule: "POST",
    endpointOrTarget: "https://api.portal.internal/v2/webhooks/deliver",
    docFileName: "webhooks-hmac-guide.md",
    docSize: "36.4 KB",
    docContent: `# Outbound Webhook Dispatcher\n\nClient: Vanguard Logistics\nCreated: 2026-09-19\nSignature Header: X-Portal-Signature-256\nRetry Policy: Exponential backoff with jitter up to 5 attempts.\n`,
    headersOrConfig: [
      {
        key: "X-Portal-Signature-256",
        value: "sha256=<hex>",
        note: "HMAC-SHA256 over timestamp + '.' + raw body",
      },
      {
        key: "X-Portal-Timestamp",
        value: "Unix epoch (s)",
        note: "Reject payloads older than 300s",
      },
      {
        key: "X-Portal-Delivery-Id",
        value: "UUID v4",
        note: "Unique event delivery identifier",
      },
    ],
    samplePayload: `{
  "event": "shipment.dispatched",
  "delivery_id": "dlv_vanguard_7731",
  "data": {
    "tracking_code": "VGD-90412-PK",
    "hub": "JHM-01"
  }
}`,
  },
  "cron-jobs/nightly-erp-reconciliation": {
    slug: "cron-jobs/nightly-erp-reconciliation",
    kind: "Cron Job",
    title: "Nightly ERP Inventory Reconciliation",
    subtitle: "Schedule: 0 2 * * * (UTC) · Automated Batch Worker",
    description:
      "Runs daily at 02:00 UTC to reconcile warehouse SKU stock and push cost-center deltas into the legacy ERP bridge.",
    clientName: "Meridian Manufacturing",
    createdDate: "2026-05-18",
    version: "v1.9.0",
    methodOrSchedule: "0 2 * * *",
    endpointOrTarget: "worker://erp-sync/nightly-reconciliation",
    docFileName: "cron-nightly-erp-runbook.md",
    docSize: "29.1 KB",
    docContent: `# Nightly ERP Inventory Reconciliation\n\nSchedule: 0 2 * * * (UTC)\nClient: Meridian Manufacturing\nCreated: 2026-05-18\nLocking: Redis distributed lease (TTL 15m).\n`,
    headersOrConfig: [
      {
        key: "Schedule (UTC)",
        value: "0 2 * * *",
        note: "Daily at 02:00 UTC",
      },
      {
        key: "Concurrency Lock",
        value: "Redis SET NX (15m)",
        note: "Prevents overlapping runs",
      },
      {
        key: "Timeout / Retries",
        value: "600s · 2 retries",
        note: "Alerts #ops-erp on failure",
      },
    ],
    samplePayload: `{
  "job": "nightly-erp-reconciliation",
  "client": "Meridian Manufacturing",
  "skus_checked": 14820,
  "deltas_pushed": 43,
  "duration_ms": 18420
}`,
  },
  "cron-jobs/hourly-ledger-settlement": {
    slug: "cron-jobs/hourly-ledger-settlement",
    kind: "Cron Job",
    title: "Hourly Ledger Settlement Sweep",
    subtitle: "Schedule: 15 * * * * (UTC) · Settlement Reconciliation",
    description:
      "Sweeps pending payment authorizations every hour at minute 15 and flags unresolved capture batches.",
    clientName: "Harbor FinTech",
    createdDate: "2026-10-04",
    version: "v2.1.0",
    methodOrSchedule: "15 * * * *",
    endpointOrTarget: "worker://ledger/hourly-settlement-sweep",
    docFileName: "cron-ledger-settlement-spec.md",
    docSize: "41.0 KB",
    docContent: `# Hourly Ledger Settlement Sweep\n\nSchedule: 15 * * * * (UTC)\nClient: Harbor FinTech\nCreated: 2026-10-04\nAlert Threshold: > 25 pending captures or 5xx response.\n`,
    headersOrConfig: [
      {
        key: "Schedule (UTC)",
        value: "15 * * * *",
        note: "Every hour at :15",
      },
      {
        key: "Batch Size",
        value: "500 transactions",
        note: "Processes oldest pending captures first",
      },
      {
        key: "Alert Threshold",
        value: "> 25 stale items",
        note: "Triggers PagerDuty warning",
      },
    ],
    samplePayload: `{
  "job": "hourly-ledger-settlement",
  "client": "Harbor FinTech",
  "settled_count": 312,
  "stale_flagged": 0
}`,
  },
  "cron-jobs/token-and-log-pruner": {
    slug: "cron-jobs/token-and-log-pruner",
    kind: "Cron Job",
    title: "Expired Webhook & Token Pruner",
    subtitle: "Schedule: 0 */6 * * * (UTC) · Retention Maintenance",
    description:
      "Purges expired ephemeral signing tokens and archives webhook delivery logs older than 90 days.",
    clientName: "Northstar Commerce",
    createdDate: "2026-11-02",
    version: "v1.4.0",
    methodOrSchedule: "0 */6 * * *",
    endpointOrTarget: "worker://maintenance/token-log-pruner",
    docFileName: "cron-retention-policy.md",
    docSize: "22.8 KB",
    docContent: `# Expired Webhook & Token Pruner\n\nSchedule: 0 */6 * * * (UTC)\nClient: Northstar Commerce\nCreated: 2026-11-02\nRetention: 90 days hot log window.\n`,
    headersOrConfig: [
      {
        key: "Schedule (UTC)",
        value: "0 */6 * * *",
        note: "Every 6 hours",
      },
      {
        key: "Retention Window",
        value: "90 days",
        note: "Cold archive exported to S3 before delete",
      },
      {
        key: "Chunk Size",
        value: "2,000 rows",
        note: "Avoids table lock contention",
      },
    ],
    samplePayload: `{
  "job": "token-and-log-pruner",
  "expired_tokens_removed": 64,
  "logs_archived": 12400
}`,
  },
};

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";

function downloadSpecFile(record: DocDetailRecord) {
  const blob = new Blob([record.docContent], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = record.docFileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function DocumentDetailPage() {
  const params = useParams<{ slug?: string[] }>();
  const [copied, setCopied] = React.useState(false);

  const joinedSlug = Array.isArray(params?.slug) ? params.slug.join("/") : "";

  const record: DocDetailRecord = React.useMemo(() => {
    if (joinedSlug && docRecords[joinedSlug]) {
      return docRecords[joinedSlug];
    }

    const leaf = joinedSlug.split("/").pop() || "integration-spec";
    const readableTitle = leaf
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const isCron = joinedSlug.startsWith("cron-jobs/");

    return {
      slug: joinedSlug || "custom-doc",
      kind: isCron ? "Cron Job" : "Guide",
      title: readableTitle,
      subtitle: `${isCron ? "Scheduled Worker" : "Platform Documentation"} · v2.14.0`,
      description: `Detailed operational guide, authentication requirements, and payload specifications for ${readableTitle}.`,
      clientName: "All Platform Clients",
      createdDate: "2026-11-15",
      version: "v2.14.0",
      methodOrSchedule: isCron ? "0 * * * *" : "HTTPS / JSON",
      endpointOrTarget: `https://api.portal.internal/v2/${leaf}`,
      docFileName: `${leaf}.md`,
      docSize: "24.0 KB",
      docContent: `# ${readableTitle}\n\nVersion: v2.14.0\nEndpoint: https://api.portal.internal/v2/${leaf}\n`,
      headersOrConfig: [
        {
          key: "Authorization",
          value: "Bearer <api_key>",
          note: "Pass via Authorization header over TLS 1.3",
        },
        {
          key: "Accept",
          value: "application/json",
          note: "Standard JSON response envelope",
        },
      ],
      samplePayload: `{
  "status": "ok",
  "resource": "${leaf}",
  "version": "v2.14.0"
}`,
    };
  }, [joinedSlug]);

  const copyPayload = async () => {
    try {
      await navigator.clipboard.writeText(record.samplePayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-8">
      {/* Breadcrumb & Back Link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/documents"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A84D6] transition-colors hover:text-[#0B4F9C]"
        >
          <ArrowLeft className="size-3.5" />
          Back to Documents
        </Link>

        <span className="font-mono text-xs text-muted-foreground">
          /documents/{record.slug}
        </span>
      </div>

      {/* Header Card */}
      <section className="relative overflow-hidden rounded-2xl border border-[#CFEAFB] bg-gradient-to-br from-[#F2F9FE] via-white to-[#E8F5FE]/70 p-6 shadow-xs sm:p-8 dark:border-border dark:from-card dark:via-card dark:to-muted/20">
        <div className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full bg-[#1EA7E8]/12 blur-3xl" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#0B4F9C] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                {record.kind}
              </span>
              <span className="rounded-md bg-[#E8F5FE] px-2 py-0.5 font-mono text-[11px] font-medium text-[#0A6AC0] dark:bg-sky-500/15 dark:text-sky-300">
                {record.version}
              </span>
            </div>

            <h1 className="text-xl font-semibold tracking-tight text-[#0B4F9C] sm:text-2xl dark:text-foreground">
              {record.title}
            </h1>
            <p className="font-mono text-xs text-[#0A6AC0] dark:text-sky-300">
              {record.subtitle}
            </p>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {record.description}
            </p>
          </div>

          {/* Linked Document Download Box */}
          <div className="flex shrink-0 flex-col justify-between gap-3 rounded-xl border border-[#CFEAFB] bg-white p-4 shadow-xs sm:min-w-64 dark:border-border dark:bg-card">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0A84D6] dark:bg-sky-500/15 dark:text-sky-300">
                <FileText className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-semibold text-foreground">
                  {record.docFileName}
                </p>
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  Linked Specification · {record.docSize}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => downloadSpecFile(record)}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
            >
              <Download className="size-3.5" />
              Download Document
            </button>
          </div>
        </div>

        {/* Metadata Bar */}
        <dl className="relative mt-6 grid grid-cols-1 gap-4 border-t border-[#CFEAFB]/80 pt-5 text-xs sm:grid-cols-3 dark:border-border">
          <div className="flex items-center gap-2.5">
            <Building2 className="size-4 shrink-0 text-[#0A84D6]" />
            <div>
              <dt className="text-muted-foreground">Client Name</dt>
              <dd className="font-semibold text-foreground">
                {record.clientName}
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Calendar className="size-4 shrink-0 text-[#0A84D6]" />
            <div>
              <dt className="text-muted-foreground">Creation Date</dt>
              <dd className="font-mono font-semibold text-foreground tabular-nums">
                {record.createdDate}
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Clock className="size-4 shrink-0 text-[#0A84D6]" />
            <div>
              <dt className="text-muted-foreground">
                {record.kind === "Cron Job" ? "Cron Expression" : "HTTP Method"}
              </dt>
              <dd className="font-mono font-semibold text-[#0B4F9C] dark:text-sky-300">
                {record.methodOrSchedule}
              </dd>
            </div>
          </div>
        </dl>
      </section>

      {/* Endpoint / Target URI */}
      <section className={`p-5 ${card}`}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Terminal className="size-4 text-[#0A84D6]" />
            {record.kind === "Cron Job" ? "Worker Target" : "Base Endpoint"}
          </span>
          <code className="rounded-lg border border-[#CFEAFB] bg-[#F2F9FE] px-3 py-1.5 font-mono text-xs text-[#0B4F9C] dark:border-border dark:bg-muted dark:text-foreground">
            {record.endpointOrTarget}
          </code>
        </div>
      </section>

      {/* Parameters / Runtime Configuration + Sample Payload */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className={`lg:col-span-7 ${card}`}>
          <header className="border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
            <h2 className="text-base font-semibold">
              {record.kind === "Cron Job"
                ? "Execution & Locking Parameters"
                : "Headers & Request Parameters"}
            </h2>
          </header>
          <div className="divide-y divide-[#E8F5FE] dark:divide-border">
            {record.headersOrConfig.map((item) => (
              <div
                key={item.key}
                className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-mono text-xs font-semibold text-[#0B4F9C] dark:text-sky-300">
                    {item.key}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.note}</p>
                </div>
                <span className="self-start rounded bg-[#F2F9FE] px-2 py-0.5 font-mono text-[11px] font-medium text-foreground sm:self-center dark:bg-muted">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className={`lg:col-span-5 ${card}`}>
          <header className="flex items-center justify-between border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
            <div className="flex items-center gap-2">
              <Code2 className="size-4 text-[#0A84D6]" />
              <h2 className="text-base font-semibold">
                {record.kind === "Cron Job"
                  ? "Sample Execution Log"
                  : "Sample Payload"}
              </h2>
            </div>
            <button
              type="button"
              onClick={copyPayload}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#CFEAFB] bg-[#F2F9FE] px-2.5 text-[11px] font-medium text-[#0B4F9C] transition-colors hover:bg-[#E8F5FE] dark:border-border dark:bg-muted dark:text-foreground"
            >
              {copied ? (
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
          </header>
          <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-foreground">
            <code>{record.samplePayload}</code>
          </pre>
        </section>
      </div>
    </div>
  );
}