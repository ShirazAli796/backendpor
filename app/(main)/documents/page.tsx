"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Code2,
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
  apiReference: string;
  fileName?: string;
  updated: string;
  version: string;
  href: string;
  icon: React.ElementType;
  highlights: string[];
};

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

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";

const inputCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

const selectTriggerCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DocumentsPage() {
  const [docs, setDocs] = React.useState<DocItem[]>(initialDocs);
  const [query, setQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState<
    "All" | DocCategory
  >("All");
  const [activeDoc, setActiveDoc] = React.useState<DocItem | null>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Add Documentation modal state
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [apiReference, setApiReference] = React.useState(
    apiReferenceOptions[0].value,
  );
  const [version, setVersion] = React.useState("v2.14.0");
  const [desc, setDesc] = React.useState("");
  const [highlightsInput, setHighlightsInput] = React.useState("");
  const [uploadedFile, setUploadedFile] = React.useState<File | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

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
        d.apiReference.toLowerCase().includes(q) ||
        (d.fileName && d.fileName.toLowerCase().includes(q)) ||
        d.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [docs, query, selectedCategory]);

  const resetForm = () => {
    setTitle("");
    setApiReference(apiReferenceOptions[0].value);
    setVersion("v2.14.0");
    setDesc("");
    setHighlightsInput("");
    setUploadedFile(null);
    setIsDragging(false);
    setFormError(null);
  };

  const handleFileChange = (file: File | undefined | null) => {
    if (!file) return;
    setUploadedFile(file);
    setFormError(null);
    if (!title.trim()) {
      const baseName = file.name
        .replace(/\.[^/.]+$/, "")
        .replace(/[-_]+/g, " ");
      setTitle(baseName);
    }
  };

  const handleAddDoc = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDesc = desc.trim();

    if (!cleanTitle) {
      setFormError("Please enter a documentation title.");
      return;
    }
    if (!cleanDesc && !uploadedFile) {
      setFormError(
        "Please add a short summary or upload a documentation file.",
      );
      return;
    }

    const refMeta = apiReferenceOptions.find((o) => o.value === apiReference);
    const parsedHighlights = highlightsInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const slug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const newDoc: DocItem = {
      id: `doc-${Date.now()}`,
      title: cleanTitle,
      desc:
        cleanDesc ||
        `Attached specification (${uploadedFile?.name}) under ${apiReference}.`,
      tag: refMeta?.category ?? "Reference",
      apiReference,
      fileName: uploadedFile?.name,
      updated: "Updated just now",
      version: version.trim() || "v2.14.0",
      href: `/documents/${slug || "custom"}`,
      icon: refMeta?.category === "Runbooks" ? LifeBuoy : FileText,
      highlights:
        parsedHighlights.length > 0
          ? parsedHighlights
          : [
              `Mapped under ${apiReference}`,
              uploadedFile
                ? `Source file: ${uploadedFile.name} (${formatFileSize(uploadedFile.size)})`
                : "Published directly from integration portal",
            ],
    };

    setDocs((prev) => [newDoc, ...prev]);
    setSelectedCategory("All");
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
                <span className="rounded-full bg-[#E8F5FE] px-2.5 py-1 text-[11px] font-medium text-[#0A6AC0] dark:bg-sky-500/15 dark:text-sky-300">
                  {d.tag}
                </span>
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

      {/* Add Documentation Modal (API Reference Dropdown + File Upload) */}
      <Modal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add Documentation"
        description="Attach a specification file or guide and map it to an API reference section."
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
              form="add-doc-form"
              className="h-9 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
            >
              Publish Doc
            </button>
          </>
        }
      >
        <form id="add-doc-form" onSubmit={handleAddDoc} className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
            >
              {formError}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">
                Document Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Webhooks Retry & Signature Spec"
                className={inputCls}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Version</label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="v2.14.0"
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              API Reference
            </label>
            <Select
              value={apiReference}
              onValueChange={(val) => {
                if (val !== null) {
                  setApiReference(val);
                }
              }}
            >
              <SelectTrigger className={selectTriggerCls}>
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
                  isDragging
                    ? "border-[#0A84D6] bg-[#E8F5FE]/70 dark:bg-sky-950/20"
                    : "border-[#CFEAFB] bg-[#F2F9FE]/40 hover:border-[#5BB5F5] hover:bg-[#F2F9FE] dark:border-border dark:bg-muted/20"
                }`}
              >
                <Upload className="mb-1.5 size-4 text-[#0A84D6]" />
                <p className="text-xs font-medium text-foreground">
                  Click to upload or drag &amp; drop a file
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  .md, .json, .yaml, .yml, .pdf, .txt
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Summary</label>
            <textarea
              rows={2}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Brief overview of what this document covers..."
              className="w-full rounded-lg border border-[#CFEAFB] bg-background p-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Key Highlights (one per line)
            </label>
            <textarea
              rows={2}
              value={highlightsInput}
              onChange={(e) => setHighlightsInput(e.target.value)}
              placeholder={"Idempotency header rules\nRetry backoff schedule"}
              className="w-full rounded-lg border border-[#CFEAFB] bg-background p-3 text-xs text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border"
            />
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
            ? `${activeDoc.apiReference} · Version ${activeDoc.version} · ${activeDoc.updated}`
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
