"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  Code2,
  Download,
  FileText,
  KeyRound,
  LifeBuoy,
  Loader2,
  Plus,
  RefreshCw,
  Search,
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
type IntegrationKind = "API" | "Cron Job" | "Webhook";

type ApiRefOption = {
  value: string;
  label: string;
  category: DocCategory;
};

type TargetOption = {
  id: string;
  label: string;
  sublabel: string;
  client: string;
  suggestedTitle: string;
};

type TargetsResponse = {
  apis: {
    id: string;
    title: string;
    method: string;
    path: string;
    service: string;
    client: string;
    environment: string;
  }[];
  cronJobs: {
    id: string;
    name: string;
    schedule: string;
    target: string;
    service: string;
    client: string;
    environment: string;
  }[];
  webhookEndpoints: {
    id: string;
    name: string;
    url: string;
    client: string;
    environment: string;
    events: string[];
  }[];
};

type ApiDocumentRecord = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: DocCategory;
  kind: "API" | "CronJob" | "Cron Job" | "Webhook";
  apiReference: string;
  clientName: string;
  version: string;
  href: string;
  highlights: string[];
  fileName: string | null;
  fileSize: number | null;
  fileMimeType: string | null;
  fileContent: string | null;
  webhookId?: string | null;
  cronJobId?: string | null;
  webhookEndpointId?: string | null;
  webhook?: { id: string; title: string; method: string; path: string } | null;
  cronJob?: { id: string; name: string; schedule: string; target: string } | null;
  webhookEndpoint?: { id: string; name: string; url: string; events: string[] } | null;
  createdDate: string;
  createdAt: string;
  updatedAt: string;
};

type DocItem = {
  id: string;
  title: string;
  desc: string;
  tag: DocCategory;
  kind: IntegrationKind;
  linkedTargetLabel?: string;
  apiReference: string;
  clientName: string;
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
  linkedTargetLabel?: string;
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
  targetId?: string;
  title?: string;
  version?: string;
  clientName?: string;
  apiReference?: string;
  file?: string;
  desc?: string;
  highlights?: string;
  submit?: string;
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

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";

const inputCls =
  "h-9 w-full min-w-0 rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-border";

const errorInputCls =
  "border-red-400 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/60";

const selectTriggerCls =
  "h-9 w-full min-w-0 rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-border [&>span]:truncate";

const selectContentCls =
  "z-[80] w-[var(--radix-select-trigger-width)] max-w-[calc(100vw-2.5rem)] max-h-60 overflow-y-auto";

function formatFileSize(bytes: number | null | undefined) {
  if (!bytes || bytes <= 0) return "24.0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatRelativeDate(iso?: string): string {
  if (!iso) return "Recently added";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  if (diffMins < 1) return "Updated just now";
  if (diffMins < 60) return `Updated ${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `Updated ${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `Updated ${diffDays}d ago`;
  return date.toISOString().slice(0, 10);
}

function getDocIcon(
  category: DocCategory,
  kind: IntegrationKind,
): React.ElementType {
  if (kind === "Webhook") return Webhook;
  if (kind === "Cron Job" || category === "Runbooks") return LifeBuoy;
  if (category === "Reference" || category === "SDKs") return Code2;
  if (category === "Guides") return BookOpen;
  return FileText;
}

function normalizeKind(kind: ApiDocumentRecord["kind"]): IntegrationKind {
  if (kind === "CronJob" || kind === "Cron Job") return "Cron Job";
  if (kind === "Webhook") return "Webhook";
  return "API";
}

function resolveLinkedTargetLabel(record: ApiDocumentRecord): string | undefined {
  if (record.webhook) {
    return `${record.webhook.title} (${record.webhook.method} ${record.webhook.path})`;
  }
  if (record.cronJob) {
    return `${record.cronJob.name} (${record.cronJob.schedule})`;
  }
  if (record.webhookEndpoint) {
    return `${record.webhookEndpoint.name} (${record.webhookEndpoint.url})`;
  }
  return undefined;
}

function mapRecordToDocItem(record: ApiDocumentRecord): DocItem {
  const kind = normalizeKind(record.kind);
  const category: DocCategory = categories.includes(record.category)
    ? record.category
    : "Reference";
  const linkedTargetLabel = resolveLinkedTargetLabel(record);

  return {
    id: record.id,
    title: record.title,
    desc: record.description,
    tag: category,
    kind,
    linkedTargetLabel,
    apiReference: record.apiReference,
    clientName: record.clientName,
    fileName: record.fileName ?? undefined,
    updated: formatRelativeDate(record.updatedAt || record.createdAt),
    version: record.version,
    href: record.href,
    icon: getDocIcon(category, kind),
    highlights:
      record.highlights?.length > 0
        ? record.highlights
        : [
            `Type: ${kind} · Client: ${record.clientName}`,
            linkedTargetLabel
              ? `Linked ${kind}: ${linkedTargetLabel}`
              : `Mapped under ${record.apiReference}`,
            record.fileName
              ? `Source file: ${record.fileName} (${formatFileSize(record.fileSize)})`
              : "Published from integration portal",
          ],
  };
}

function mapRecordToTableRow(record: ApiDocumentRecord): IntegrationDocRow {
  const kind = normalizeKind(record.kind);
  const slugLeaf = record.slug || "spec";
  const createdDate = record.createdDate
    ? record.createdDate.slice(0, 10)
    : record.createdAt
      ? record.createdAt.slice(0, 10)
      : new Date().toISOString().slice(0, 10);

  return {
    id: record.id,
    kind,
    linkedTargetLabel: resolveLinkedTargetLabel(record),
    title: record.title,
    description: record.description,
    clientName: record.clientName,
    createdDate,
    href: record.href,
    docFileName: record.fileName || `${slugLeaf}.md`,
    docSize: formatFileSize(record.fileSize),
    docContent:
      record.fileContent ||
      `# ${record.title}\n\nType: ${kind}\nClient: ${record.clientName}\nReference: ${record.apiReference}\n\n${record.description}\n`,
  };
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
  const [docs, setDocs] = React.useState<DocItem[]>([]);
  const [integrationDocs, setIntegrationDocs] = React.useState<
    IntegrationDocRow[]
  >([]);

  const [targetsData, setTargetsData] = React.useState<TargetsResponse>({
    apis: [],
    cronJobs: [],
    webhookEndpoints: [],
  });
  const [isLoadingTargets, setIsLoadingTargets] = React.useState(false);

  const [isLoadingDocs, setIsLoadingDocs] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [fetchError, setFetchError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);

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

  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [kind, setKind] = React.useState<IntegrationKind>("API");
  const [targetId, setTargetId] = React.useState<string>("");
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

  const loadDocuments = React.useCallback(async (opts?: { silent?: boolean }) => {
    const silent = opts?.silent ?? false;
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoadingDocs(true);
    }
    setFetchError(null);

    try {
      const res = await fetch("/api/documents", {
        method: "GET",
        cache: "no-store",
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to load documents from database.");
      }

      const records: ApiDocumentRecord[] = Array.isArray(data?.documents)
        ? data.documents
        : [];

      setDocs(records.map(mapRecordToDocItem));
      setIntegrationDocs(records.map(mapRecordToTableRow));
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Unable to load documents.",
      );
    } finally {
      setIsLoadingDocs(false);
      setIsRefreshing(false);
    }
  }, []);

  const loadTargets = React.useCallback(async () => {
    setIsLoadingTargets(true);
    try {
      const res = await fetch("/api/documents/targets", {
        method: "GET",
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setTargetsData({
        apis: Array.isArray(data?.apis) ? data.apis : [],
        cronJobs: Array.isArray(data?.cronJobs) ? data.cronJobs : [],
        webhookEndpoints: Array.isArray(data?.webhookEndpoints)
          ? data.webhookEndpoints
          : [],
      });
    } finally {
      setIsLoadingTargets(false);
    }
  }, []);

  React.useEffect(() => {
    void loadDocuments();
    void loadTargets();
  }, [loadDocuments, loadTargets]);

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

  const availableTargets: TargetOption[] = React.useMemo(() => {
    if (kind === "Cron Job") {
      return targetsData.cronJobs.map((job) => ({
        id: job.id,
        label: `${job.name} (${job.schedule})`,
        sublabel: `${job.client} · ${job.environment}`,
        client: job.client,
        suggestedTitle: `${job.name} (${job.schedule})`,
      }));
    }
    if (kind === "Webhook") {
      return targetsData.webhookEndpoints.map((ep) => ({
        id: ep.id,
        label: `${ep.name} — ${ep.client}`,
        sublabel: `${ep.url} · ${ep.environment}`,
        client: ep.client,
        suggestedTitle: `${ep.name} Webhook Spec`,
      }));
    }
    return targetsData.apis.map((api) => ({
      id: api.id,
      label: `${api.title} (${api.method} ${api.path})`,
      sublabel: `${api.client} · ${api.environment}`,
      client: api.client,
      suggestedTitle: `${api.title} (${api.method} ${api.path})`,
    }));
  }, [kind, targetsData]);

  const triggerDocDownload = async (row: IntegrationDocRow) => {
    if (downloadingId) return;
    setDownloadingId(row.id);

    try {
      const res = await fetch(
        `/api/documents/${encodeURIComponent(row.id)}/download`,
      );
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = row.docFileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        return;
      }

      const fallbackBlob = new Blob([row.docContent], {
        type: "text/plain;charset=utf-8",
      });
      const fallbackUrl = URL.createObjectURL(fallbackBlob);
      const a = document.createElement("a");
      a.href = fallbackUrl;
      a.download = row.docFileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(fallbackUrl);
    } finally {
      setDownloadingId(null);
    }
  };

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
        d.clientName.toLowerCase().includes(q) ||
        (d.linkedTargetLabel &&
          d.linkedTargetLabel.toLowerCase().includes(q)) ||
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
        row.kind.toLowerCase().includes(q) ||
        (row.linkedTargetLabel &&
          row.linkedTargetLabel.toLowerCase().includes(q))
      );
    });
  }, [integrationDocs, tableKindFilter, tableSearch]);

  const resetForm = () => {
    setKind("API");
    setTargetId("");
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

  const handleTargetSelect = (selectedId: string) => {
    setTargetId(selectedId);
    clearFieldError("targetId");

    const found = availableTargets.find((t) => t.id === selectedId);
    if (!found) return;

    if (!clientName.trim() && found.client) {
      setClientName(found.client);
      clearFieldError("clientName");
    }
    if (!title.trim() && found.suggestedTitle) {
      setTitle(found.suggestedTitle);
      clearFieldError("title");
    }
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

    if (kind !== "API" && kind !== "Cron Job" && kind !== "Webhook") {
      errors.kind = "Select API, Cron Job, or Webhook.";
    }

    if (!targetId) {
      errors.targetId = `Select which ${kind} this document belongs to.`;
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
    } else if (cleanDesc && cleanDesc.length > 500) {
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

  const handleAddDoc = async (e: React.FormEvent) => {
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
      const cleanTitle = title.trim();
      const cleanClient = clientName.trim();
      const cleanDesc = desc.trim();
      const cleanVersion = version.trim();
      const refMeta = apiReferenceOptions.find((o) => o.value === apiReference);

      const formData = new FormData();
      formData.append("kind", kind);
      formData.append("targetId", targetId);
      formData.append("title", cleanTitle);
      formData.append("clientName", cleanClient);
      formData.append("apiReference", apiReference);
      formData.append("category", refMeta?.category ?? "Reference");
      formData.append(
        "version",
        cleanVersion.startsWith("v") || /^\d/.test(cleanVersion)
          ? cleanVersion
          : `v${cleanVersion}`,
      );
      formData.append("description", cleanDesc);
      formData.append("highlights", highlightsInput);
      if (uploadedFile) {
        formData.append("file", uploadedFile);
      }

      const res = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setFieldErrors({
          submit: data?.error || "Failed to publish documentation.",
        });
        return;
      }

      if (data?.document) {
        const createdRecord = data.document as ApiDocumentRecord;
        setDocs((prev) => [mapRecordToDocItem(createdRecord), ...prev]);
        setIntegrationDocs((prev) => [
          mapRecordToTableRow(createdRecord),
          ...prev,
        ]);
      } else {
        await loadDocuments({ silent: true });
      }

      setSelectedCategory("All");
      setTableKindFilter("All");
      setIsAddOpen(false);
      resetForm();
    } catch (err) {
      setFieldErrors({
        submit:
          err instanceof Error
            ? err.message
            : "Network error while publishing documentation.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title + Refresh + Add Documentation Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
            Documents
          </h1>
          <p className="text-sm text-muted-foreground">
            Guides, API references, webhook specs and runbooks for your
            integration team.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => void loadDocuments({ silent: true })}
            disabled={isLoadingDocs || isRefreshing}
            aria-label="Refresh documents"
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
              void loadTargets();
              setIsAddOpen(true);
            }}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4F9C]"
          >
            <Plus className="size-4" />
            Add Documentation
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
            onClick={() => void loadDocuments()}
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-red-300 bg-white px-2.5 font-semibold text-red-700 hover:bg-red-50 dark:border-red-500/40 dark:bg-card dark:text-red-200"
          >
            Try again
          </button>
        </div>
      )}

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
              placeholder="Search guides, endpoints, webhooks and runbooks…"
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
        {isLoadingDocs ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={`doc-skeleton-${idx}`}
              className={`flex h-44 flex-col justify-between p-5 ${card}`}
            >
              <div className="flex items-start justify-between">
                <div className="size-10 animate-pulse rounded-lg bg-[#E8F5FE] dark:bg-muted" />
                <div className="h-5 w-20 animate-pulse rounded-full bg-[#E8F5FE] dark:bg-muted" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-2/3 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
              </div>
              <div className="flex justify-between">
                <div className="h-3 w-24 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                <div className="h-3 w-14 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
              </div>
            </div>
          ))
        ) : filteredDocs.length === 0 ? (
          <div
            className={`col-span-full p-10 text-center text-sm text-muted-foreground ${card}`}
          >
            {docs.length === 0
              ? 'No documents in the database yet. Click "Add Documentation" to create one.'
              : "No documents match your current filter."}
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
                {d.linkedTargetLabel && (
                  <p className="truncate font-mono text-[11px] text-[#0A6AC0] dark:text-sky-300">
                    ↳ {d.linkedTargetLabel}
                  </p>
                )}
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

      {/* Bottom Table: APIs, Cron Jobs & Client Webhooks Documentation */}
      <section className={card}>
        <header className="flex flex-col gap-3 border-b border-[#E8F5FE] px-5 py-4 lg:flex-row lg:items-center lg:justify-between dark:border-border">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <h2 className="text-base font-semibold">
                API, Cron Job &amp; Webhook Documentation
              </h2>
              <p className="text-xs text-muted-foreground">
                Open a title to view its documentation page, or download the
                linked specification file below.
              </p>
            </div>

            <div className="flex rounded-lg border border-[#CFEAFB] bg-[#F2F9FE] p-0.5 text-xs dark:border-border dark:bg-muted">
              {(["All", "API", "Cron Job", "Webhook"] as const).map(
                (tabKind) => (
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
                ),
              )}
            </div>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="Filter API, cron job, webhook, client..."
              aria-label="Filter API, cron job, and webhook documents"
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
              {isLoadingDocs ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={`row-skeleton-${idx}`}>
                    <td className="py-4 pl-5 pr-3">
                      <div className="h-4 w-44 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                    </td>
                    <td className="px-3 py-4">
                      <div className="h-4 w-64 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                    <td className="px-3 py-4">
                      <div className="h-4 w-28 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                    <td className="px-3 py-4">
                      <div className="h-4 w-24 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                    <td className="py-4 pl-3 pr-5 text-right">
                      <div className="ml-auto h-6 w-32 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                    </td>
                  </tr>
                ))
              ) : filteredIntegrationDocs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-xs text-muted-foreground"
                  >
                    {integrationDocs.length === 0
                      ? "No integration documents stored yet."
                      : "No API, cron job, or webhook documentation matches your filter."}
                  </td>
                </tr>
              ) : (
                filteredIntegrationDocs.map((row) => {
                  const isDownloadingThis = downloadingId === row.id;
                  return (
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
                                : row.kind === "Webhook"
                                  ? "bg-sky-100 text-[#0B4F9C] dark:bg-cyan-500/15 dark:text-cyan-300"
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
                          {row.linkedTargetLabel && (
                            <p className="font-mono text-[11px] text-muted-foreground">
                              {row.linkedTargetLabel}
                            </p>
                          )}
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
                            disabled={isDownloadingThis}
                            onClick={() => void triggerDocDownload(row)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0A84D6] transition-colors hover:text-[#0B4F9C] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isDownloadingThis ? (
                              <>
                                <Loader2 className="size-3 animate-spin" />
                                Downloading...
                              </>
                            ) : (
                              <>
                                <Download className="size-3" />
                                Download ({row.docSize})
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Documentation Modal */}
      <Modal
        open={isAddOpen}
        onClose={() => {
          if (isSubmitting) return;
          setIsAddOpen(false);
          setFieldErrors({});
        }}
        title="Add Documentation"
        description="Choose API, Cron Job, or Client Webhook, select the specific integration target, and attach a specification file."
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
              form="add-doc-form"
              disabled={isSubmitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
              {isSubmitting ? "Publishing..." : "Publish Doc"}
            </button>
          </>
        }
      >
        <form
          id="add-doc-form"
          onSubmit={(e) => void handleAddDoc(e)}
          noValidate
          className="space-y-4 overflow-x-hidden"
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

          {/* Dropdown 1: Integration Type (API | Cron Job | Webhook) & Dropdown 2: Specific Target */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label className="mb-1 block text-xs font-medium">
                Integration Type <span className="text-red-500">*</span>
              </label>
              <Select
                value={kind}
                disabled={isSubmitting}
                onValueChange={(val) => {
                  if (val !== null) {
                    setKind(val as IntegrationKind);
                    setTargetId("");
                    clearFieldError("kind");
                    clearFieldError("targetId");
                  }
                }}
              >
                <SelectTrigger
                  aria-invalid={Boolean(fieldErrors.kind)}
                  className={`${selectTriggerCls} ${fieldErrors.kind ? errorInputCls : ""}`}
                >
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  sideOffset={4}
                  className={selectContentCls}
                >
                  <SelectItem value="API">API</SelectItem>
                  <SelectItem value="Cron Job">Cron Job</SelectItem>
                  <SelectItem value="Webhook">Webhook (Client)</SelectItem>
                </SelectContent>
              </Select>
              {fieldErrors.kind && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.kind}
                </p>
              )}
            </div>

            <div className="min-w-0">
              <label className="mb-1 block text-xs font-medium">
                Select {kind} <span className="text-red-500">*</span>
              </label>
              <Select
                value={targetId}
                disabled={isSubmitting || isLoadingTargets}
                onValueChange={(val) => {
                  if (val !== null) {
                    handleTargetSelect(val);
                  }
                }}
              >
                <SelectTrigger
                  aria-invalid={Boolean(fieldErrors.targetId)}
                  className={`${selectTriggerCls} ${fieldErrors.targetId ? errorInputCls : ""}`}
                >
                  <SelectValue
                    placeholder={
                      isLoadingTargets
                        ? `Loading ${kind}s...`
                        : availableTargets.length === 0
                          ? `No ${kind}s found`
                          : `Choose ${kind}`
                    }
                  />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  sideOffset={4}
                  className={selectContentCls}
                >
                  {availableTargets.length === 0 ? (
                    <SelectItem value="__empty" disabled>
                      No {kind} records available
                    </SelectItem>
                  ) : (
                    availableTargets.map((item) => (
                      <SelectItem
                        key={item.id}
                        value={item.id}
                        title={item.label}
                        className="truncate"
                      >
                        {item.label}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {fieldErrors.targetId && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.targetId}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="min-w-0 sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">
                Document Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={isSubmitting}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearFieldError("title");
                }}
                placeholder={
                  kind === "Cron Job"
                    ? "e.g. Nightly Ledger Sync (0 2 * * *)"
                    : kind === "Webhook"
                      ? "e.g. Order Shipment Client Webhook Spec"
                      : "e.g. Payments Authorization Endpoint Spec"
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

            <div className="min-w-0">
              <label className="mb-1 block text-xs font-medium">
                Version <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={isSubmitting}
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

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label className="mb-1 block text-xs font-medium">
                Client Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={isSubmitting}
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

            <div className="min-w-0">
              <label className="mb-1 block text-xs font-medium">
                API Reference <span className="text-red-500">*</span>
              </label>
              <Select
                value={apiReference}
                disabled={isSubmitting}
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
                <SelectContent
                  position="popper"
                  sideOffset={4}
                  className={selectContentCls}
                >
                  {apiReferenceOptions.map((opt) => (
                    <SelectItem
                      key={opt.value}
                      value={opt.value}
                      title={opt.label}
                      className="truncate"
                    >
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
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Upload File (Spec, Markdown, JSON, YAML, PDF)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              disabled={isSubmitting}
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
                  disabled={isSubmitting}
                  onClick={() => {
                    setUploadedFile(null);
                    clearFieldError("file");
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  aria-label="Remove uploaded file"
                  className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white hover:text-foreground disabled:opacity-50 dark:hover:bg-card"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => {
                  if (!isSubmitting) fileInputRef.current?.click();
                }}
                onDragOver={(e) => {
                  if (isSubmitting) return;
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  if (isSubmitting) return;
                  e.preventDefault();
                  setIsDragging(false);
                  handleFileChange(e.dataTransfer.files?.[0]);
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center transition-colors ${
                  isSubmitting ? "cursor-not-allowed opacity-60" : ""
                } ${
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
              disabled={isSubmitting}
              value={desc}
              onChange={(e) => {
                setDesc(e.target.value);
                clearFieldError("desc");
              }}
              placeholder="Brief overview of what this document covers..."
              aria-invalid={Boolean(fieldErrors.desc)}
              className={`w-full rounded-lg border border-[#CFEAFB] bg-background p-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-border ${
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
              disabled={isSubmitting}
              value={highlightsInput}
              onChange={(e) => {
                setHighlightsInput(e.target.value);
                clearFieldError("highlights");
              }}
              placeholder={"Idempotency header rules\nRetry backoff schedule"}
              aria-invalid={Boolean(fieldErrors.highlights)}
              className={`w-full rounded-lg border border-[#CFEAFB] bg-background p-3 text-xs text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-border ${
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

            {activeDoc.linkedTargetLabel && (
              <div className="flex items-center gap-2 rounded-lg border border-[#CFEAFB] bg-[#F2F9FE] px-3 py-2 text-xs dark:border-border dark:bg-muted/40">
                <Webhook className="size-4 shrink-0 text-[#0A84D6]" />
                <span className="font-mono font-medium">
                  {activeDoc.linkedTargetLabel}
                </span>
              </div>
            )}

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