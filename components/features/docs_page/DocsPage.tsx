"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Download,
  FileText,
  KeyRound,
  LifeBuoy,
  Plus,
  Search,
  ShieldCheck,
  Upload,
  Webhook,
  X,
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

type DocCategory = "Guides" | "Reference" | "SDKs" | "Runbooks" | "Changelog";
type IntegrationKind = "API" | "Cron Job";

type ApiRefOption = {
  value: string;
  label: string;
  category: DocCategory;
};

type DocItem = {
  id: string;
  title: string;
  desc: string;
  tag: DocCategory;
  kind: IntegrationKind;
  apiReference: string;
  fileName?: string;
  updated: string;
  version: string;
  href: string;
  icon: React.ElementType;
  highlights: string[];
};

type IntegrationDocRow = {
  id: string;
  kind: IntegrationKind;
  title: string;
  description: string;
  clientName: string;
  createdDate: string;
  href: string;
  docFileName: string;
  docSize: string;
  docContent: string;
};

type DocFormErrors = {
  kind?: string;
  title?: string;
  version?: string;
  clientName?: string;
  apiReference?: string;
  file?: string;
  desc?: string;
  highlights?: string;
};

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = [
  ".md",
  ".mdx",
  ".json",
  ".yaml",
  ".yml",
  ".pdf",
  ".txt",
];

const categories: ("All" | DocCategory)[] = [
  "All",
  "Guides",
  "Reference",
  "SDKs",
  "Runbooks",
  "Changelog",
];

const apiReferenceOptions: ApiRefOption[] = [
  {
    value: "API Reference v2 (Core)",
    label: "API Reference v2 — Core Endpoints",
    category: "Reference",
  },
  {
    value: "Payments & Webhooks v2",
    label: "API Reference v2 — Payments & Webhooks",
    category: "Reference",
  },
  {
    value: "CRM & Orders v2",
    label: "API Reference v2 — CRM & Orders",
    category: "Reference",
  },
  {
    value: "Integration & Auth Guide",
    label: "Integration Guide — Auth & Keys",
    category: "Guides",
  },
  {
    value: "Incident Runbooks",
    label: "Runbooks — Incident & Escalation",
    category: "Runbooks",
  },
];

const quickLinks = [
  {
    title: "Quickstart",
    desc: "Make your first API call in 5 minutes",
    icon: BookOpen,
    href: "/documents/quickstart",
  },
  {
    title: "Authentication",
    desc: "API keys, OAuth and token scopes",
    icon: KeyRound,
    href: "/documents/authentication",
  },
  {
    title: "Webhooks",
    desc: "Events, signatures and retries",
    icon: Webhook,
    href: "/documents/webhooks",
  },
];

const initialDocs: DocItem[] = [
  {
    id: "api-reference-v2",
    title: "API Reference v2",
    desc: "Complete endpoint reference with request and response examples.",
    tag: "Reference",
    kind: "API",
    apiReference: "API Reference v2 (Core)",
    updated: "Updated 2h ago",
    version: "v2.14.0",
    href: "/documents/api-reference-v2",
    icon: Code2,
    highlights: [
      "Idempotency-Key header behavior on mutating POST endpoints",
      "Cursor pagination parameters and standard 4xx/5xx error payloads",
      "Sandbox vs. live base URLs and webhook event schemas",
    ],
  },
  {
    id: "integration-guide",
    title: "Integration Guide",
    desc: "Step-by-step guide to connecting your system to our platform.",
    tag: "Guides",
    kind: "API",
    apiReference: "Integration & Auth Guide",
    updated: "Updated yesterday",
    version: "v2.14.0",
    href: "/documents/integration-guide",
    icon: BookOpen,
    highlights: [
      "Provisioning environment credentials and rotating secret keys",
      "Verifying HMAC signatures before processing incoming events",
      "Testing end-to-end flows in staging prior to cutover",
    ],
  },
  {
    id: "rate-limits-quotas",
    title: "Rate Limits & Quotas",
    desc: "How limits work, headers to watch and how to request increases.",
    tag: "Reference",
    kind: "API",
    apiReference: "API Reference v2 (Core)",
    updated: "Updated 3 days ago",
    version: "v2.4.0",
    href: "/documents/rate-limits",
    icon: FileText,
    highlights: [
      "Reading X-RateLimit-Remaining and Retry-After response headers",
      "Token bucket burst allowances per client tier",
      "Handling 429 responses with jittered exponential backoff",
    ],
  },
  {
    id: "security-compliance",
    title: "Security & Compliance",
    desc: "Encryption, data residency, audit logging and access controls.",
    tag: "Guides",
    kind: "API",
    apiReference: "Integration & Auth Guide",
    updated: "Updated 1 week ago",
    version: "2026.3",
    href: "/documents/security",
    icon: ShieldCheck,
    highlights: [
      "TLS 1.3 in transit and AES-256 encryption at rest",
      "Role-based access permissions and IP allowlisting",
      "Exporting immutable audit logs for security reviews",
    ],
  },
  {
    id: "incident-response-runbook",
    title: "Incident Response Runbook",
    desc: "What to do when an integration fails, with escalation paths.",
    tag: "Runbooks",
    kind: "Cron Job",
    apiReference: "Incident Runbooks",
    updated: "Updated 2 weeks ago",
    version: "v1.8.0",
    href: "/documents/runbooks/incident-response",
    icon: LifeBuoy,
    highlights: [
      "Triaging elevated p95 latency vs. upstream 5xx errors",
      "Draining stuck webhook queues safely without duplicate charges",
      "On-call escalation steps and postmortem checklist",
    ],
  },
  {
    id: "sdks-libraries",
    title: "SDKs & Libraries",
    desc: "Official clients for Node.js, Python, PHP and Go.",
    tag: "SDKs",
    kind: "API",
    apiReference: "API Reference v2 (Core)",
    updated: "Updated 2 weeks ago",
    version: "v4.2.0",
    href: "/documents/sdks",
    icon: Code2,
    highlights: [
      "Type-safe request/response models and automatic retries",
      "Built-in webhook signature verification helpers",
      "Minimum runtime versions and upgrade notes",
    ],
  },
];

const initialIntegrationDocs: IntegrationDocRow[] = [
  {
    id: "idoc-payments",
    kind: "API",
    title: "Payment Authorization Gateway (POST /v2/payments)",
    description:
      "Authorizes card and wallet charges, enforces idempotency keys, and emits settlement events.",
    clientName: "Northstar Commerce",
    createdDate: "2026-08-14",
    href: "/documents/apis/payment-authorization-gateway",
    docFileName: "payments-v2-spec.md",
    docSize: "48.2 KB",
    docContent:
      "# Payment Authorization Gateway (POST /v2/payments)\n\nClient: Northstar Commerce\nRequired Header: Idempotency-Key\nResponse: 201 Created with authorization_id and status.\n",
  },
  {
    id: "idoc-customers",
    kind: "API",
    title: "Customer Directory Sync (GET /v2/customers)",
    description:
      "Retrieves normalized customer profiles, account tiers, and billing contacts with cursor pagination.",
    clientName: "Atlas Retail Group",
    createdDate: "2026-07-02",
    href: "/documents/apis/customer-directory-sync",
    docFileName: "customers-sync-openapi.json",
    docSize: "84.6 KB",
    docContent:
      '{\n  "endpoint": "GET /v2/customers",\n  "client": "Atlas Retail Group",\n  "pagination": "cursor"\n}\n',
  },
  {
    id: "idoc-webhooks",
    kind: "API",
    title: "Outbound Webhook Dispatcher (POST /v2/webhooks/deliver)",
    description:
      "Signs outbound HMAC-SHA256 payloads and dispatches shipment updates with exponential backoff.",
    clientName: "Vanguard Logistics",
    createdDate: "2026-09-19",
    href: "/documents/apis/outbound-webhook-dispatcher",
    docFileName: "webhooks-hmac-guide.md",
    docSize: "36.4 KB",
    docContent:
      "# Outbound Webhook Dispatcher\n\nClient: Vanguard Logistics\nSignature Header: X-Portal-Signature-256\nRetry Policy: Exponential backoff with jitter up to 5 attempts.\n",
  },
  {
    id: "idoc-nightly-erp",
    kind: "Cron Job",
    title: "Nightly ERP Inventory Reconciliation (0 2 * * *)",
    description:
      "Runs daily at 02:00 UTC to reconcile warehouse SKU stock and push cost-center deltas to ERP.",
    clientName: "Meridian Manufacturing",
    createdDate: "2026-05-18",
    href: "/documents/cron-jobs/nightly-erp-reconciliation",
    docFileName: "cron-nightly-erp-runbook.md",
    docSize: "29.1 KB",
    docContent:
      "# Nightly ERP Inventory Reconciliation\n\nSchedule: 0 2 * * * (UTC)\nClient: Meridian Manufacturing\nLocking: Redis distributed lease (TTL 15m).\n",
  },
  {
    id: "idoc-settlement-cron",
    kind: "Cron Job",
    title: "Hourly Ledger Settlement Sweep (15 * * * *)",
    description:
      "Sweeps pending payment authorizations every hour and flags unresolved capture batches.",
    clientName: "Harbor FinTech",
    createdDate: "2026-10-04",
    href: "/documents/cron-jobs/hourly-ledger-settlement",
    docFileName: "cron-ledger-settlement-spec.md",
    docSize: "41.0 KB",
    docContent:
      "# Hourly Ledger Settlement Sweep\n\nSchedule: 15 * * * * (UTC)\nClient: Harbor FinTech\nAlert Threshold: > 25 pending captures or 5xx response.\n",
  },
  {
    id: "idoc-token-cleanup",
    kind: "Cron Job",
    title: "Expired Webhook & Token Pruner (0 */6 * * *)",
    description:
      "Purges expired ephemeral signing tokens and archives webhook delivery logs older than 90 days.",
    clientName: "Northstar Commerce",
    createdDate: "2026-11-02",
    href: "/documents/cron-jobs/token-and-log-pruner",
    docFileName: "cron-retention-policy.md",
    docSize: "22.8 KB",
    docContent:
      "# Expired Webhook & Token Pruner\n\nSchedule: 0 */6 * * * (UTC)\nClient: Northstar Commerce\nRetention: 90 days hot log window.\n",
  },
];

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";

const inputCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

const errorInputCls =
  "border-red-400 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/60";

const selectTriggerCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function triggerDocDownload(row: IntegrationDocRow) {
  const blob = new Blob([row.docContent], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = row.docFileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function validateFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
  if (!hasAllowedExt) {
    return "Unsupported format. Use .md, .mdx, .json, .yaml, .yml, .pdf, or .txt.";
  }
  if (file.size === 0) {
    return "Uploaded file cannot be empty.";
  }
  if (file.size > MAX_FILE_BYTES) {
    return "File size must be 5 MB or less.";
  }
  return null;
}

export default function DocumentsPage() {
  const [docs, setDocs] = React.useState<DocItem[]>(initialDocs);
  const [integrationDocs, setIntegrationDocs] = React.useState<
    IntegrationDocRow[]
  >(initialIntegrationDocs);
  const [query, setQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState<
    "All" | DocCategory
  >("All");
  const [activeDoc, setActiveDoc] = React.useState<DocItem | null>(null);
  const [tableKindFilter, setTableKindFilter] = React.useState<
    "All" | IntegrationKind
  >("All");
  const [tableSearch, setTableSearch] = React.useState("");
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Add Documentation modal state
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [kind, setKind] = React.useState<IntegrationKind>("API");
  const [title, setTitle] = React.useState("");
  const [clientName, setClientName] = React.useState("");
  const [apiReference, setApiReference] = React.useState(
    apiReferenceOptions[0].value,
  );
  const [version, setVersion] = React.useState("v2.14.0");
  const [desc, setDesc] = React.useState("");
  const [highlightsInput, setHighlightsInput] = React.useState("");
  const [uploadedFile, setUploadedFile] = React.useState<File | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<DocFormErrors>({});

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredDocs = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs.filter((d) => {
      const matchesCategory =
        selectedCategory === "All" || d.tag === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.desc.toLowerCase().includes(q) ||
        d.tag.toLowerCase().includes(q) ||
        d.kind.toLowerCase().includes(q) ||
        d.apiReference.toLowerCase().includes(q) ||
        (d.fileName && d.fileName.toLowerCase().includes(q)) ||
        d.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [docs, query, selectedCategory]);

  const filteredIntegrationDocs = React.useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return integrationDocs.filter((row) => {
      if (tableKindFilter !== "All" && row.kind !== tableKindFilter) {
        return false;
      }
      if (!q) return true;
      return (
        row.title.toLowerCase().includes(q) ||
        row.description.toLowerCase().includes(q) ||
        row.clientName.toLowerCase().includes(q) ||
        row.docFileName.toLowerCase().includes(q) ||
        row.kind.toLowerCase().includes(q)
      );
    });
  }, [integrationDocs, tableKindFilter, tableSearch]);

  const resetForm = () => {
    setKind("API");
    setTitle("");
    setClientName("");
    setApiReference(apiReferenceOptions[0].value);
    setVersion("v2.14.0");
    setDesc("");
    setHighlightsInput("");
    setUploadedFile(null);
    setIsDragging(false);
    setFieldErrors({});
  };

  const clearFieldError = (field: keyof DocFormErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleFileChange = (file: File | undefined | null) => {
    if (!file) return;
    const fileErr = validateFile(file);
    if (fileErr) {
      setUploadedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setFieldErrors((prev) => ({ ...prev, file: fileErr }));
      return;
    }

    setUploadedFile(file);
    clearFieldError("file");
    clearFieldError("desc");

    if (!title.trim()) {
      const baseName = file.name
        .replace(/\.[^/.]+$/, "")
        .replace(/[-_]+/g, " ");
      setTitle(baseName);
      clearFieldError("title");
    }
  };

  const validateForm = (): DocFormErrors => {
    const errors: DocFormErrors = {};
    const cleanTitle = title.trim();
    const cleanClient = clientName.trim();
    const cleanVersion = version.trim();
    const cleanDesc = desc.trim();

    if (kind !== "API" && kind !== "Cron Job") {
      errors.kind = "Select whether this is for an API or a Cron Job.";
    }

    if (!cleanTitle) {
      errors.title = "Document title is required.";
    } else if (cleanTitle.length < 3) {
      errors.title = "Title must be at least 3 characters.";
    } else if (cleanTitle.length > 120) {
      errors.title = "Title must be 120 characters or fewer.";
    }

    if (!cleanClient) {
      errors.clientName = "Client name is required.";
    } else if (cleanClient.length < 2) {
      errors.clientName = "Client name must be at least 2 characters.";
    }

    if (!cleanVersion) {
      errors.version = "Version is required (e.g. v2.14.0).";
    } else if (!/^v?\d+\.\d+(\.\d+)?(-[a-zA-Z0-9.]+)?$/.test(cleanVersion)) {
      errors.version = "Use semver format like v2.14.0 or 2026.3.";
    }

    if (!apiReferenceOptions.some((o) => o.value === apiReference)) {
      errors.apiReference = "Select a valid API reference.";
    }

    if (uploadedFile) {
      const fileErr = validateFile(uploadedFile);
      if (fileErr) errors.file = fileErr;
    }

    if (!cleanDesc && !uploadedFile) {
      errors.desc = "Provide a summary or upload a documentation file.";
    } else if (cleanDesc && cleanDesc.length < 10) {
      errors.desc = "Summary must be at least 10 characters.";
    } else if (cleanDesc.length > 500) {
      errors.desc = "Summary must be 500 characters or fewer.";
    }

    const parsedHighlights = highlightsInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (parsedHighlights.length > 8) {
      errors.highlights = "Enter up to 8 highlight lines.";
    } else if (parsedHighlights.some((h) => h.length > 140)) {
      errors.highlights = "Each highlight must be 140 characters or fewer.";
    }

    return errors;
  };

  const handleAddDoc = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const cleanTitle = title.trim();
    const cleanClient = clientName.trim();
    const cleanDesc = desc.trim();
    const cleanVersion = version.trim();
    const refMeta = apiReferenceOptions.find((o) => o.value === apiReference);
    const parsedHighlights = highlightsInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const slug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const routePrefix = kind === "Cron Job" ? "cron-jobs" : "apis";
    const resolvedHref = `/documents/${routePrefix}/${slug || "custom"}`;
    const resolvedDesc =
      cleanDesc ||
      `Attached specification (${uploadedFile?.name}) under ${apiReference}.`;
    const resolvedFileName = uploadedFile?.name ?? `${slug || "spec"}.md`;
    const resolvedSize = uploadedFile
      ? formatFileSize(uploadedFile.size)
      : "24.0 KB";

    const newDoc: DocItem = {
      id: `doc-${Date.now()}`,
      title: cleanTitle,
      desc: resolvedDesc,
      tag: refMeta?.category ?? "Reference",
      kind,
      apiReference,
      fileName: uploadedFile?.name,
      updated: "Updated just now",
      version:
        cleanVersion.startsWith("v") || /^\d/.test(cleanVersion)
          ? cleanVersion
          : `v${cleanVersion}`,
      href: resolvedHref,
      icon: kind === "Cron Job" ? LifeBuoy : FileText,
      highlights:
        parsedHighlights.length > 0
          ? parsedHighlights
          : [
              `Type: ${kind} · Client: ${cleanClient}`,
              `Mapped under ${apiReference}`,
              uploadedFile
                ? `Source file: ${uploadedFile.name} (${formatFileSize(uploadedFile.size)})`
                : "Published directly from integration portal",
            ],
    };

    const newTableRow: IntegrationDocRow = {
      id: `idoc-${Date.now()}`,
      kind,
      title: cleanTitle,
      description: resolvedDesc,
      clientName: cleanClient,
      createdDate: new Date().toISOString().slice(0, 10),
      href: resolvedHref,
      docFileName: resolvedFileName,
      docSize: resolvedSize,
      docContent: `# ${cleanTitle}\n\nType: ${kind}\nClient: ${cleanClient}\nReference: ${apiReference}\n\n${resolvedDesc}\n`,
    };

    setDocs((prev) => [newDoc, ...prev]);
    setIntegrationDocs((prev) => [newTableRow, ...prev]);
    setSelectedCategory("All");
    setTableKindFilter("All");
    setIsAddOpen(false);
    resetForm();
  };

  return (
    <div className="space-y-8">
      {/* Title + Add Documentation Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
            Documents
          </h1>
          <p className="text-sm text-muted-foreground">
            Guides, API references, specs and runbooks for your integration
            team.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setIsAddOpen(true);
          }}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4F9C] sm:self-auto"
        >
          <Plus className="size-4" />
          Add Documentation
        </button>
      </div>

      {/* Search hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B4F9C] via-[#0A6AC0] to-[#1EA7E8] p-6 text-white shadow-lg shadow-[#0A84D6]/20 md:p-8">
        <div className="pointer-events-none absolute -top-16 -right-16 size-72 rounded-full bg-[#5BB5F5]/40 blur-3xl" />
        <div className="relative max-w-xl space-y-4">
          <h2 className="text-xl font-semibold tracking-tight">
            Find what you need, fast
          </h2>
          <div className="flex h-11 items-center gap-3 rounded-lg bg-white px-4 text-sm text-foreground shadow">
            <Search className="size-4 shrink-0 text-[#0A84D6]" />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides, endpoints and runbooks…"
              aria-label="Search documentation"
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-muted-foreground outline-none"
            />
            <kbd className="ml-auto shrink-0 rounded border border-[#CFEAFB] bg-[#F2F9FE] px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600">
              ⌘K
            </kbd>
          </div>
        </div>
      </section>

      {/* Quick links */}
      <section className="grid gap-4 md:grid-cols-3">
        {quickLinks.map((q) => (
          <Link
            key={q.title}
            href={q.href}
            className={`group flex items-center gap-4 p-5 transition-all hover:-translate-y-0.5 hover:border-[#5BB5F5] hover:shadow-md hover:shadow-[#0A84D6]/10 ${card}`}
          >
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0A84D6] to-[#1EA7E8] text-white">
              <q.icon className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{q.title}</p>
              <p className="text-xs text-muted-foreground">{q.desc}</p>
            </div>
            <ArrowUpRight className="size-4 text-[#1EA7E8] opacity-0 transition group-hover:opacity-100" />
          </Link>
        ))}
      </section>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => {
          const active = selectedCategory === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedCategory(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "bg-[#0B4F9C] text-white"
                  : "border border-[#CFEAFB] bg-white text-[#0A6AC0] hover:bg-[#E8F5FE] dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-muted"
              }`}
            >
              {c}
            </button>
          );
        })}
      </div>

      {/* Document grid */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filteredDocs.length === 0 ? (
          <div
            className={`col-span-full p-10 text-center text-sm text-muted-foreground ${card}`}
          >
            No documents match your current filter.
          </div>
        ) : (
          filteredDocs.map((d) => (
            <article
              key={d.id}
              onClick={() => setActiveDoc(d)}
              className={`group flex cursor-pointer flex-col gap-4 p-5 transition-all hover:-translate-y-0.5 hover:border-[#5BB5F5] hover:shadow-md hover:shadow-[#0A84D6]/10 ${card}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0A84D6] dark:bg-sky-500/15 dark:text-sky-300">
                  <d.icon className="size-5" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md border border-[#CFEAFB] bg-[#F2F9FE] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0B4F9C] dark:border-border dark:bg-muted dark:text-foreground">
                    {d.kind}
                  </span>
                  <span className="rounded-full bg-[#E8F5FE] px-2.5 py-1 text-[11px] font-medium text-[#0A6AC0] dark:bg-sky-500/15 dark:text-sky-300">
                    {d.tag}
                  </span>
                </div>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold group-hover:text-[#0A84D6]">
                  {d.title}
                </h3>
                <p className="text-sm text-muted-foreground">{d.desc}</p>
                {d.fileName && (
                  <p className="inline-flex items-center gap-1 rounded border border-[#CFEAFB] bg-[#F2F9FE] px-2 py-0.5 font-mono text-[11px] text-[#0B4F9C] dark:border-border dark:bg-muted dark:text-foreground">
                    <FileText className="size-3 text-[#0A84D6]" />
                    {d.fileName}
                  </p>
                )}
              </div>
              <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
                <span>{d.updated}</span>
                <span className="font-mono text-[11px] text-[#0A84D6]">
                  Preview →
                </span>
              </div>
            </article>
          ))
        )}
      </section>

      {/* Bottom Table: APIs & Cron Jobs Linked Documentation */}
      <section className={card}>
        <header className="flex flex-col gap-3 border-b border-[#E8F5FE] px-5 py-4 lg:flex-row lg:items-center lg:justify-between dark:border-border">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <h2 className="text-base font-semibold">
                API &amp; Cron Job Documentation
              </h2>
              <p className="text-xs text-muted-foreground">
                Open a title to view its documentation page, or download the
                linked specification file below.
              </p>
            </div>

            <div className="flex rounded-lg border border-[#CFEAFB] bg-[#F2F9FE] p-0.5 text-xs dark:border-border dark:bg-muted">
              {(["All", "API", "Cron Job"] as const).map((tabKind) => (
                <button
                  key={tabKind}
                  type="button"
                  onClick={() => setTableKindFilter(tabKind)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    tableKindFilter === tabKind
                      ? "bg-white text-[#0B4F9C] shadow-xs dark:bg-background dark:text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tabKind === "All" ? "All" : `${tabKind}s`}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="Filter API, cron job, client..."
              aria-label="Filter API and cron job documents"
              className="h-8 w-full rounded-lg border border-[#CFEAFB] bg-[#F2F9FE]/70 pr-3 pl-8 text-xs text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:bg-background dark:border-border dark:bg-muted/40"
            />
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-210 text-sm">
            <thead>
              <tr className="border-b border-[#E8F5FE] text-left text-[11px] uppercase tracking-wider text-muted-foreground dark:border-border">
                <th className="py-3 pl-5 pr-3 font-medium">Title</th>
                <th className="px-3 py-3 font-medium">Description</th>
                <th className="px-3 py-3 font-medium">Client Name</th>
                <th className="px-3 py-3 font-medium">Creation Date</th>
                <th className="py-3 pl-3 pr-5 text-right font-medium">
                  Linked Document
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8F5FE] dark:divide-border">
              {filteredIntegrationDocs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-xs text-muted-foreground"
                  >
                    No API or cron job documentation matches your filter.
                  </td>
                </tr>
              ) : (
                filteredIntegrationDocs.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-[#F2F9FE]/80 dark:hover:bg-muted/30"
                  >
                    <td className="py-4 pl-5 pr-3 align-top">
                      <div className="space-y-1">
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            row.kind === "API"
                              ? "bg-[#E8F5FE] text-[#0A6AC0] dark:bg-sky-500/15 dark:text-sky-300"
                              : "bg-[#0B4F9C]/10 text-[#0B4F9C] dark:bg-sky-400/15 dark:text-sky-200"
                          }`}
                        >
                          {row.kind}
                        </span>
                        <div>
                          <Link
                            href={row.href}
                            className="group inline-flex items-center gap-1 font-semibold text-[#0B4F9C] hover:text-[#0A84D6] hover:underline dark:text-foreground"
                          >
                            <span>{row.title}</span>
                            <ArrowUpRight className="size-3.5 shrink-0 text-[#0A84D6] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </Link>
                        </div>
                      </div>
                    </td>

                    <td className="max-w-sm px-3 py-4 align-top text-xs leading-relaxed text-muted-foreground">
                      {row.description}
                    </td>

                    <td className="px-3 py-4 align-top text-xs font-medium text-foreground whitespace-nowrap">
                      {row.clientName}
                    </td>

                    <td className="px-3 py-4 align-top font-mono text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                      {row.createdDate}
                    </td>

                    <td className="py-4 pl-3 pr-5 text-right align-top">
                      <div className="inline-flex flex-col items-end gap-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#CFEAFB] bg-[#F2F9FE] px-2.5 py-1 font-mono text-[11px] font-medium text-[#0B4F9C] dark:border-border dark:bg-muted dark:text-foreground">
                          <FileText className="size-3.5 shrink-0 text-[#0A84D6]" />
                          {row.docFileName}
                        </span>
                        <button
                          type="button"
                          onClick={() => triggerDocDownload(row)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0A84D6] transition-colors hover:text-[#0B4F9C] hover:underline"
                        >
                          <Download className="size-3" />
                          Download ({row.docSize})
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Documentation Modal */}
      <Modal
        open={isAddOpen}
        onClose={() => {
          setIsAddOpen(false);
          setFieldErrors({});
        }}
        title="Add Documentation"
        description="Choose whether this documentation is for an API or a Cron Job, attach a file, and map it to a reference."
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setIsAddOpen(false);
                setFieldErrors({});
              }}
              className="h-9 rounded-lg border border-[#CFEAFB] bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted dark:border-border"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="add-doc-form"
              className="h-9 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
            >
              Publish Doc
            </button>
          </>
        }
      >
        <form
          id="add-doc-form"
          onSubmit={handleAddDoc}
          noValidate
          className="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Integration Type <span className="text-red-500">*</span>
              </label>
              <Select
                value={kind}
                onValueChange={(val) => {
                  if (val !== null) {
                    setKind(val as IntegrationKind);
                    clearFieldError("kind");
                  }
                }}
              >
                <SelectTrigger
                  aria-invalid={Boolean(fieldErrors.kind)}
                  className={`${selectTriggerCls} ${fieldErrors.kind ? errorInputCls : ""}`}
                >
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="API">API</SelectItem>
                  <SelectItem value="Cron Job">Cron Job</SelectItem>
                </SelectContent>
              </Select>
              {fieldErrors.kind && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.kind}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Client Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => {
                  setClientName(e.target.value);
                  clearFieldError("clientName");
                }}
                placeholder="e.g. Northstar Commerce"
                aria-invalid={Boolean(fieldErrors.clientName)}
                className={`${inputCls} ${fieldErrors.clientName ? errorInputCls : ""}`}
              />
              {fieldErrors.clientName && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.clientName}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">
                Document Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearFieldError("title");
                }}
                placeholder={
                  kind === "Cron Job"
                    ? "e.g. Nightly Ledger Sync (0 2 * * *)"
                    : "e.g. Webhooks Retry & Signature Spec"
                }
                aria-invalid={Boolean(fieldErrors.title)}
                className={`${inputCls} ${fieldErrors.title ? errorInputCls : ""}`}
              />
              {fieldErrors.title && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Version <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => {
                  setVersion(e.target.value);
                  clearFieldError("version");
                }}
                placeholder="v2.14.0"
                aria-invalid={Boolean(fieldErrors.version)}
                className={`${inputCls} font-mono ${fieldErrors.version ? errorInputCls : ""}`}
              />
              {fieldErrors.version && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.version}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              API Reference <span className="text-red-500">*</span>
            </label>
            <Select
              value={apiReference}
              onValueChange={(val) => {
                if (val !== null) {
                  setApiReference(val);
                  clearFieldError("apiReference");
                }
              }}
            >
              <SelectTrigger
                aria-invalid={Boolean(fieldErrors.apiReference)}
                className={`${selectTriggerCls} ${fieldErrors.apiReference ? errorInputCls : ""}`}
              >
                <SelectValue placeholder="Select an API reference" />
              </SelectTrigger>
              <SelectContent>
                {apiReferenceOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldErrors.apiReference && (
              <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.apiReference}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Upload File (Spec, Markdown, JSON, YAML, PDF)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.mdx,.json,.yaml,.yml,.pdf,.txt"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="hidden"
            />

            {uploadedFile ? (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#CFEAFB] bg-[#F2F9FE] px-3.5 py-2.5 dark:border-border dark:bg-muted/40">
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs font-semibold text-[#0B4F9C] dark:text-foreground">
                    {uploadedFile.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground tabular-nums">
                    {formatFileSize(uploadedFile.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUploadedFile(null);
                    clearFieldError("file");
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  aria-label="Remove uploaded file"
                  className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white hover:text-foreground dark:hover:bg-card"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFileChange(e.dataTransfer.files?.[0]);
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center transition-colors ${
                  fieldErrors.file
                    ? "border-red-400 bg-red-50/50 dark:border-red-500/60 dark:bg-red-950/10"
                    : isDragging
                      ? "border-[#0A84D6] bg-[#E8F5FE]/70 dark:bg-sky-950/20"
                      : "border-[#CFEAFB] bg-[#F2F9FE]/40 hover:border-[#5BB5F5] hover:bg-[#F2F9FE] dark:border-border dark:bg-muted/20"
                }`}
              >
                <Upload className="mb-1.5 size-4 text-[#0A84D6]" />
                <p className="text-xs font-medium text-foreground">
                  Click to upload or drag &amp; drop a file
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  .md, .json, .yaml, .yml, .pdf, .txt · Max 5 MB
                </p>
              </div>
            )}
            {fieldErrors.file && (
              <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.file}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Summary {!uploadedFile && <span className="text-red-500">*</span>}
            </label>
            <textarea
              rows={2}
              value={desc}
              onChange={(e) => {
                setDesc(e.target.value);
                clearFieldError("desc");
              }}
              placeholder="Brief overview of what this document covers..."
              aria-invalid={Boolean(fieldErrors.desc)}
              className={`w-full rounded-lg border border-[#CFEAFB] bg-background p-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border ${
                fieldErrors.desc ? errorInputCls : ""
              }`}
            />
            {fieldErrors.desc && (
              <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.desc}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Key Highlights (one per line)
            </label>
            <textarea
              rows={2}
              value={highlightsInput}
              onChange={(e) => {
                setHighlightsInput(e.target.value);
                clearFieldError("highlights");
              }}
              placeholder={"Idempotency header rules\nRetry backoff schedule"}
              aria-invalid={Boolean(fieldErrors.highlights)}
              className={`w-full rounded-lg border border-[#CFEAFB] bg-background p-3 text-xs text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border ${
                fieldErrors.highlights ? errorInputCls : ""
              }`}
            />
            {fieldErrors.highlights && (
              <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.highlights}
              </p>
            )}
          </div>
        </form>
      </Modal>

      {/* Custom Modal Preview */}
      <Modal
        open={Boolean(activeDoc)}
        onClose={() => setActiveDoc(null)}
        title={activeDoc?.title ?? "Document Details"}
        description={
          activeDoc
            ? `${activeDoc.kind} · ${activeDoc.apiReference} · Version ${activeDoc.version} · ${activeDoc.updated}`
            : undefined
        }
        footer={
          activeDoc && (
            <>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                className="h-9 rounded-lg border border-[#CFEAFB] bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted dark:border-border"
              >
                Close
              </button>
              <Link
                href={activeDoc.href}
                onClick={() => setActiveDoc(null)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
              >
                Open full doc
                <ArrowUpRight className="size-3.5" />
              </Link>
            </>
          )
        }
      >
        {activeDoc && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-foreground">
              {activeDoc.desc}
            </p>

            {activeDoc.fileName && (
              <div className="flex items-center gap-2 rounded-lg border border-[#CFEAFB] bg-white px-3 py-2 text-xs dark:border-border dark:bg-card">
                <FileText className="size-4 text-[#0A84D6]" />
                <span className="font-mono font-medium">
                  {activeDoc.fileName}
                </span>
              </div>
            )}

            <div className="rounded-lg border border-[#E8F5FE] bg-[#F2F9FE]/60 p-3.5 dark:border-border dark:bg-muted/30">
              <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Key Topics Covered
              </p>
              <ul className="space-y-2 text-xs text-foreground/90">
                {activeDoc.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#0A84D6]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
