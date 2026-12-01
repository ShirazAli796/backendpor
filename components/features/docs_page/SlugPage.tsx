"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  Clock,
  Code2,
  Copy,
  Download,
  FileText,
  Loader2,
  RefreshCw,
  Terminal,
} from "lucide-react";

type DetailKind = "API" | "Cron Job" | "Guide";

type ApiDocumentDetailResponse = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: "Guides" | "Reference" | "SDKs" | "Runbooks" | "Changelog";
  kind: "API" | "CronJob" | "Cron Job";
  apiReference: string;
  clientName: string;
  version: string;
  href: string;
  highlights: string[];
  fileName: string | null;
  fileSize: number | null;
  fileMimeType: string | null;
  fileContent: string | null;
  createdDate: string;
  createdAt: string;
  updatedAt: string;
  webhook?: {
    method: string;
    path: string;
    url: string | null;
    service: string;
    environment: string;
  } | null;
  cronJob?: {
    schedule: string;
    target: string;
    service: string;
    environment: string;
  } | null;
};

type DocDetailRecord = {
  id: string;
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
  highlights: string[];
  headersOrConfig: { key: string; value: string; note: string }[];
  samplePayload: string;
};

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";

function formatFileSize(bytes: number | null | undefined) {
  if (!bytes || bytes <= 0) return "24.0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function mapApiRecordToDetail(
  doc: ApiDocumentDetailResponse,
  fallbackSlug: string,
): DocDetailRecord {
  const isCron = doc.kind === "CronJob" || doc.kind === "Cron Job";
  const detailKind: DetailKind = isCron
    ? "Cron Job"
    : doc.category === "Guides"
      ? "Guide"
      : "API";

  const methodOrSchedule = isCron
    ? doc.cronJob?.schedule || "0 * * * *"
    : doc.webhook?.method || "HTTPS / JSON";

  const endpointOrTarget = isCron
    ? doc.cronJob?.target || `worker://jobs/${doc.slug}`
    : doc.webhook?.url ||
      (doc.webhook?.path
        ? `https://api.portal.internal${doc.webhook.path}`
        : `https://api.portal.internal/v2/${doc.slug}`);

  const createdDate = doc.createdDate
    ? doc.createdDate.slice(0, 10)
    : doc.createdAt
      ? doc.createdAt.slice(0, 10)
      : new Date().toISOString().slice(0, 10);

  const headersOrConfig = isCron
    ? [
        {
          key: "Schedule (UTC)",
          value: methodOrSchedule,
          note: "Configured cron trigger expression",
        },
        {
          key: "Reference",
          value: doc.apiReference,
          note: "Mapped operational runbook & specification",
        },
        {
          key: "Environment",
          value: doc.cronJob?.environment || "Production",
          note: "Target worker execution environment",
        },
      ]
    : [
        {
          key: "Authorization",
          value: "Bearer <api_key>",
          note: "Pass via Authorization header over TLS 1.3",
        },
        {
          key: "Reference",
          value: doc.apiReference,
          note: "Mapped API specification group",
        },
        {
          key: "Accept",
          value: "application/json",
          note: "Standard JSON response envelope",
        },
      ];

  const samplePayload = isCron
    ? JSON.stringify(
        {
          job: doc.slug,
          client: doc.clientName,
          schedule: methodOrSchedule,
          version: doc.version,
          status: "completed",
        },
        null,
        2,
      )
    : JSON.stringify(
        {
          status: "ok",
          resource: doc.slug,
          client: doc.clientName,
          version: doc.version,
        },
        null,
        2,
      );

  return {
    id: doc.id,
    slug: fallbackSlug || doc.slug,
    kind: detailKind,
    title: doc.title,
    subtitle: `${doc.apiReference} · ${doc.version}`,
    description: doc.description,
    clientName: doc.clientName,
    createdDate,
    version: doc.version,
    methodOrSchedule,
    endpointOrTarget,
    docFileName: doc.fileName || `${doc.slug}.md`,
    docSize: formatFileSize(doc.fileSize),
    docContent:
      doc.fileContent ||
      `# ${doc.title}\n\nClient: ${doc.clientName}\nVersion: ${doc.version}\nReference: ${doc.apiReference}\n\n${doc.description}\n`,
    highlights: doc.highlights ?? [],
    headersOrConfig,
    samplePayload,
  };
}

export default function DocumentDetailPage() {
  const params = useParams<{ slug?: string[] }>();
  const joinedSlug = Array.isArray(params?.slug) ? params.slug.join("/") : "";

  const [record, setRecord] = React.useState<DocDetailRecord | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [isNotFound, setIsNotFound] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const loadDocumentDetail = React.useCallback(async () => {
    if (!joinedSlug) {
      setIsLoading(false);
      setIsNotFound(true);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setIsNotFound(false);

    try {
      const leaf = joinedSlug.split("/").pop() || joinedSlug;
      const res = await fetch(
        `/api/documents/${encodeURIComponent(leaf)}?slug=${encodeURIComponent(joinedSlug)}`,
        {
          method: "GET",
          cache: "no-store",
        },
      );

      if (res.status === 404) {
        setRecord(null);
        setIsNotFound(true);
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to load document details.");
      }

      if (data?.document) {
        setRecord(
          mapApiRecordToDetail(
            data.document as ApiDocumentDetailResponse,
            joinedSlug,
          ),
        );
      } else {
        setIsNotFound(true);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to load document.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [joinedSlug]);

  React.useEffect(() => {
    void loadDocumentDetail();
  }, [loadDocumentDetail]);

  const downloadSpecFile = async () => {
    if (!record || isDownloading) return;
    setIsDownloading(true);

    try {
      const res = await fetch(
        `/api/documents/${encodeURIComponent(record.id)}/download`,
      );
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = record.docFileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        return;
      }

      // Fallback if only inline text content is available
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
    } finally {
      setIsDownloading(false);
    }
  };

  const copyPayload = async () => {
    if (!record) return;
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
          /documents/{joinedSlug || "unknown"}
        </span>
      </div>

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#CFEAFB] bg-card p-6 sm:p-8 dark:border-border">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="w-full max-w-xl space-y-3">
                <div className="flex gap-2">
                  <div className="h-5 w-16 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                  <div className="h-5 w-16 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                </div>
                <div className="h-7 w-3/4 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                <div className="h-12 w-full animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
              </div>

              <div className="h-28 w-full animate-pulse rounded-xl bg-[#F2F9FE] sm:w-64 dark:bg-muted/70" />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#CFEAFB]/80 pt-5 sm:grid-cols-3 dark:border-border">
              <div className="h-10 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
              <div className="h-10 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
              <div className="h-10 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
            </div>
          </div>

          <div className={`h-16 animate-pulse p-5 ${card}`} />

          <div className="grid gap-6 lg:grid-cols-12">
            <div className={`h-56 animate-pulse lg:col-span-7 ${card}`} />
            <div className={`h-56 animate-pulse lg:col-span-5 ${card}`} />
          </div>
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-300 bg-red-50/70 p-8 text-center dark:border-red-500/40 dark:bg-red-950/20"
        >
          <AlertCircle className="size-6 text-red-600 dark:text-red-400" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-red-800 dark:text-red-200">
              Unable to load documentation
            </h2>
            <p className="text-xs text-red-700 dark:text-red-300">
              {errorMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadDocumentDetail()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white hover:bg-[#0B4F9C]"
          >
            <RefreshCw className="size-3.5" />
            Retry
          </button>
        </div>
      ) : isNotFound || !record ? (
        <div
          className={`flex flex-col items-center justify-center gap-3 p-10 text-center ${card}`}
        >
          <FileText className="size-7 text-[#0A84D6]" />
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-foreground">
              Document not found
            </h2>
            <p className="text-xs text-muted-foreground">
              No specification matches{" "}
              <code className="font-mono">/documents/{joinedSlug}</code>.
            </p>
          </div>
          <Link
            href="/documents"
            className="mt-1 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white hover:bg-[#0B4F9C]"
          >
            <ArrowLeft className="size-3.5" />
            Return to Documents
          </Link>
        </div>
      ) : (
        <>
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
                  disabled={isDownloading}
                  onClick={() => void downloadSpecFile()}
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isDownloading ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Downloading...
                    </>
                  ) : (
                    <>
                      <Download className="size-3.5" />
                      Download Document
                    </>
                  )}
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
                    {record.kind === "Cron Job"
                      ? "Cron Expression"
                      : "HTTP Method"}
                  </dt>
                  <dd className="font-mono font-semibold text-[#0B4F9C] dark:text-sky-300">
                    {record.methodOrSchedule}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {/* Optional Key Highlights */}
          {record.highlights.length > 0 && (
            <section className={`p-5 ${card}`}>
              <h2 className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Key Highlights
              </h2>
              <ul className="grid gap-2 text-xs text-foreground/90 sm:grid-cols-2">
                {record.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#0A84D6]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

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
                      <p className="text-xs text-muted-foreground">
                        {item.note}
                      </p>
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
                  onClick={() => void copyPayload()}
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
        </>
      )}
    </div>
  );
}