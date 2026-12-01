"use client";

import * as React from "react";
import {
  Activity,
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Timer,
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

type JobStatus = "operational" | "paused" | "failed";
type JobState = "active" | "idle" | "running";
type Environment = "Production" | "Staging" | "Development";

type ApiCronJobRecord = {
  id: string;
  name: string;
  schedule: string;
  target: string;
  service: string;
  client: string;
  environment: Environment;
  status: JobStatus;
  state: JobState;
  lastDurationMs: number | null;
  lastRun: string | null;
  nextRun: string | null;
  createdOn: string;
  description: string;
  runs: number[];
};

type CronJob = {
  id: string;
  name: string;
  schedule: string;
  target: string;
  service: string;
  client: string;
  environment: Environment;
  status: JobStatus;
  state: JobState;
  lastDurationMs: number | null;
  lastRun: string;
  nextRun: string;
  createdOn: string;
  description: string;
  runs: number[];
};

type CronFormErrors = {
  name?: string;
  client?: string;
  schedule?: string;
  target?: string;
  service?: string;
  environment?: string;
  state?: string;
  status?: string;
  duration?: string;
  description?: string;
  submit?: string;
};

const PAGE_SIZE = 5;
const CRON_FIELD_REGEX =
  /^(\*(?:\/\d+)?|\d+(?:-\d+)?(?:\/\d+)?(?:,\d+(?:-\d+)?(?:\/\d+)?)*)$/;

const statusStyle: Record<
  JobStatus,
  { label: string; cls: string; dot: string }
> = {
  operational: {
    label: "Operational",
    cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  paused: {
    label: "Paused",
    cls: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  failed: {
    label: "Failed",
    cls: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
    dot: "bg-red-500",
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

function formatUtcTimestamp(iso?: string | null, fallback = "—"): string {
  if (!iso) return fallback;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.toISOString().slice(0, 10)} ${d.toISOString().slice(11, 16)} UTC`;
}

function isValidCronSchedule(expr: string): boolean {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) return false;
  return parts.every((p) => CRON_FIELD_REGEX.test(p));
}

function mapApiCronJob(rec: ApiCronJobRecord): CronJob {
  return {
    id: rec.id,
    name: rec.name,
    schedule: rec.schedule,
    target: rec.target,
    service: rec.service,
    client: rec.client,
    environment: rec.environment,
    status: rec.status,
    state: rec.state,
    lastDurationMs: rec.lastDurationMs,
    lastRun: formatUtcTimestamp(rec.lastRun, "Not run yet"),
    nextRun:
      rec.state === "idle" && !rec.nextRun
        ? "Paused / Idle"
        : formatUtcTimestamp(rec.nextRun, "Scheduled"),
    createdOn: formatUtcTimestamp(rec.createdOn, "—"),
    description: rec.description,
    runs:
      Array.isArray(rec.runs) && rec.runs.length > 0
        ? rec.runs
        : [30, 32, 29, 34, 31, 28, 30, 33, 29, 31, 30, 28],
  };
}

export default function CronJobsPage() {
  const [jobs, setJobs] = React.useState<CronJob[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [fetchError, setFetchError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [togglingJobId, setTogglingJobId] = React.useState<string | null>(null);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [activeJobId, setActiveJobId] = React.useState<string | null>(null);

  // Add Cron Job modal state
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [schedule, setSchedule] = React.useState("*/15 * * * *");
  const [target, setTarget] = React.useState("");
  const [service, setService] = React.useState("");
  const [client, setClient] = React.useState("");
  const [environment, setEnvironment] =
    React.useState<Environment>("Production");
  const [state, setState] = React.useState<JobState>("active");
  const [status, setStatus] = React.useState<JobStatus>("operational");
  const [durationInput, setDurationInput] = React.useState("250");
  const [description, setDescription] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<CronFormErrors>({});

  const loadJobs = React.useCallback(async (opts?: { silent?: boolean }) => {
    const silent = opts?.silent ?? false;
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setFetchError(null);

    try {
      const res = await fetch("/api/cron-jobs", {
        method: "GET",
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to load cron jobs.");
      }
      const records: ApiCronJobRecord[] = Array.isArray(data?.cronJobs)
        ? data.cronJobs
        : [];
      setJobs(records.map(mapApiCronJob));
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Unable to load cron jobs.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const stats = React.useMemo(() => {
    const total = jobs.length;
    const activeCount = jobs.filter((j) => j.state === "active").length;
    const durations = jobs
      .map((j) => j.lastDurationMs)
      .filter((d): d is number => typeof d === "number" && d > 0);
    const avgMs =
      durations.length > 0
        ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
        : 0;
    const healthyCount = jobs.filter((j) => j.status === "operational").length;
    const successRate =
      total > 0 ? `${((healthyCount / total) * 100).toFixed(1)}%` : "100%";

    return [
      {
        label: "Scheduled Jobs",
        value: String(total),
        hint: `${activeCount} active · ${Math.max(0, total - activeCount)} non-active`,
        icon: Timer,
      },
      {
        label: "Avg. Duration",
        value: durations.length > 0 ? `${avgMs} ms` : "—",
        hint:
          durations.length > 0
            ? `Across ${durations.length} recorded runs`
            : "No duration metrics yet",
        icon: Clock,
      },
      {
        label: "Operational Jobs",
        value: String(healthyCount),
        hint: `${jobs.filter((j) => j.status === "failed").length} failed · ${jobs.filter((j) => j.status === "paused").length} paused`,
        icon: Activity,
      },
      {
        label: "Healthy Ratio",
        value: successRate,
        hint: "Operational vs. total jobs",
        icon: CheckCircle2,
      },
    ];
  }, [jobs]);

  const filteredJobs = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (job) =>
        job.name.toLowerCase().includes(q) ||
        job.schedule.toLowerCase().includes(q) ||
        job.target.toLowerCase().includes(q) ||
        job.service.toLowerCase().includes(q) ||
        job.client.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q),
    );
  }, [jobs, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedJobs = React.useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredJobs.slice(start, start + PAGE_SIZE);
  }, [filteredJobs, safePage]);

  const selectedJob = jobs.find((j) => j.id === activeJobId) ?? null;

  const clearError = (field: keyof CronFormErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const toggleJobState = async (job: CronJob) => {
    if (togglingJobId) return;
    setTogglingJobId(job.id);

    const nextState: JobState = job.state === "active" ? "idle" : "active";
    const nextStatus: JobStatus =
      nextState === "idle" && job.status === "operational"
        ? "paused"
        : nextState === "active" && job.status === "paused"
          ? "operational"
          : job.status;

    try {
      const res = await fetch(`/api/cron-jobs/${encodeURIComponent(job.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: nextState, status: nextStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.cronJob) {
          const updated = mapApiCronJob(data.cronJob as ApiCronJobRecord);
          setJobs((prev) =>
            prev.map((item) => (item.id === job.id ? updated : item)),
          );
          return;
        }
      }

      setJobs((prev) =>
        prev.map((item) =>
          item.id === job.id
            ? {
                ...item,
                state: nextState,
                status: nextStatus,
                nextRun: nextState === "idle" ? "Paused / Idle" : "Scheduled",
              }
            : item,
        ),
      );
    } finally {
      setTogglingJobId(null);
    }
  };

  const resetForm = () => {
    setName("");
    setSchedule("*/15 * * * *");
    setTarget("");
    setService("");
    setClient("");
    setEnvironment("Production");
    setState("active");
    setStatus("operational");
    setDurationInput("250");
    setDescription("");
    setFieldErrors({});
  };

  const validateForm = (): CronFormErrors => {
    const errors: CronFormErrors = {};
    const cleanName = name.trim();
    const cleanClient = client.trim();
    const cleanSchedule = schedule.trim();
    const cleanTarget = target.trim();
    const cleanService = service.trim();
    const cleanDesc = description.trim();

    if (!cleanName) {
      errors.name = "Job name is required.";
    } else if (cleanName.length < 3) {
      errors.name = "Job name must be at least 3 characters.";
    } else if (cleanName.length > 100) {
      errors.name = "Job name must be 100 characters or fewer.";
    }

    if (!cleanClient) {
      errors.client = "Client name is required.";
    } else if (cleanClient.length < 2) {
      errors.client = "Client name must be at least 2 characters.";
    } else if (cleanClient.length > 100) {
      errors.client = "Client name must be 100 characters or fewer.";
    }

    if (!cleanSchedule) {
      errors.schedule = "Cron expression is required.";
    } else if (!isValidCronSchedule(cleanSchedule)) {
      errors.schedule =
        "Use a valid 5-field cron expression (e.g. */15 * * * *).";
    }

    if (!cleanTarget) {
      errors.target = "Worker or endpoint target is required.";
    } else if (
      !cleanTarget.startsWith("/") &&
      !/^https?:\/\//i.test(cleanTarget) &&
      !/^[a-z]+:\/\//i.test(cleanTarget)
    ) {
      errors.target =
        "Target must start with '/' or a scheme (e.g. /jobs/sync).";
    } else if (cleanTarget.length > 250) {
      errors.target = "Target must be 250 characters or fewer.";
    }

    if (!cleanService) {
      errors.service = "Service name is required.";
    } else if (cleanService.length < 2) {
      errors.service = "Service must be at least 2 characters.";
    } else if (cleanService.length > 80) {
      errors.service = "Service must be 80 characters or fewer.";
    }

    if (status !== "failed") {
      const parsedDuration = Number(durationInput);
      if (
        !durationInput.trim() ||
        !Number.isFinite(parsedDuration) ||
        parsedDuration < 1 ||
        parsedDuration > 3_600_000
      ) {
        errors.duration = "Enter a duration between 1 and 3,600,000 ms.";
      }
    }

    if (!cleanDesc) {
      errors.description = "Description is required.";
    } else if (cleanDesc.length < 10) {
      errors.description = "Description must be at least 10 characters.";
    } else if (cleanDesc.length > 500) {
      errors.description = "Description must be 500 characters or fewer.";
    }

    return errors;
  };

  const handleAddJob = async (e: React.FormEvent) => {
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
      const payload = {
        name: name.trim(),
        client: client.trim(),
        schedule: schedule.trim(),
        target: target.trim(),
        service: service.trim(),
        environment,
        state,
        status,
        lastDurationMs: status === "failed" ? null : Number(durationInput),
        description: description.trim(),
      };

      const res = await fetch("/api/cron-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setFieldErrors({
          submit: data?.error || "Failed to create cron job.",
        });
        return;
      }

      if (data?.cronJob) {
        const created = mapApiCronJob(data.cronJob as ApiCronJobRecord);
        setJobs((prev) => [created, ...prev]);
      } else {
        await loadJobs({ silent: true });
      }

      setPage(1);
      setIsAddOpen(false);
      resetForm();
    } catch (err) {
      setFieldErrors({
        submit:
          err instanceof Error
            ? err.message
            : "Network error while creating cron job.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header + Refresh + Add Cron Job Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
            Cron Jobs
          </h1>
          <p className="text-sm text-muted-foreground">
            Scheduled background workers, sync intervals, execution timings, and
            client targets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#CFEAFB] bg-white px-3 py-1.5 text-xs font-medium text-[#0B4F9C] dark:border-border dark:bg-card dark:text-foreground">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#1EA7E8] opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-[#1EA7E8]" />
            </span>
            Scheduler online
          </span>

          <button
            type="button"
            onClick={() => void loadJobs({ silent: true })}
            disabled={isLoading || isRefreshing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CFEAFB] bg-white px-3 text-xs font-medium text-[#0B4F9C] transition-colors hover:bg-[#E8F5FE] disabled:cursor-not-allowed disabled:opacity-60 dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-muted"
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
              setIsAddOpen(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4F9C]"
          >
            <Plus className="size-4" />
            Add Cron Job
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
            onClick={() => void loadJobs()}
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

      {/* Cron Jobs Table */}
      <section className={card}>
        <header className="flex flex-col gap-3 border-b border-[#E8F5FE] px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-border">
          <div>
            <h2 className="text-base font-semibold">Scheduled Jobs</h2>
            <p className="text-xs text-muted-foreground">
              Showing up to {PAGE_SIZE} jobs per page · click any row to inspect
              details and toggle active/idle state
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search job, schedule, client..."
              aria-label="Search cron jobs"
              className="h-8 w-full rounded-lg border border-[#CFEAFB] bg-[#F2F9FE]/70 pr-3 pl-8 text-xs text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:bg-background dark:border-border dark:bg-muted/40"
            />
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-sm">
            <thead>
              <tr className="border-b border-[#E8F5FE] text-left text-[11px] uppercase tracking-wider text-muted-foreground dark:border-border">
                <th className="py-3 pl-5 pr-3 font-medium">Job &amp; Target</th>
                <th className="px-3 py-3 font-medium">Schedule</th>
                <th className="px-3 py-3 font-medium">Client</th>
                <th className="px-3 py-3 font-medium">State</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 font-medium">Duration</th>
                <th className="py-3 pl-3 pr-5 text-right font-medium">
                  Trend (12h)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8F5FE] dark:divide-border">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={`cron-skel-${idx}`}>
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="h-4 w-44 animate-pulse rounded bg-[#E8F5FE] dark:bg-muted" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-5 w-24 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-4 w-28 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-5 w-16 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-5 w-20 animate-pulse rounded-full bg-[#E8F5FE] dark:bg-muted" />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="h-4 w-14 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                    <td className="py-3.5 pl-3 pr-5">
                      <div className="ml-auto h-6 w-20 animate-pulse rounded bg-[#F2F9FE] dark:bg-muted/70" />
                    </td>
                  </tr>
                ))
              ) : paginatedJobs.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-xs text-muted-foreground"
                  >
                    {jobs.length === 0
                      ? 'No cron jobs in database yet. Click "Add Cron Job" to create one.'
                      : `No cron jobs match "${searchQuery}".`}
                  </td>
                </tr>
              ) : (
                paginatedJobs.map((job) => {
                  const st = statusStyle[job.status];
                  return (
                    <tr
                      key={job.id}
                      onClick={() => setActiveJobId(job.id)}
                      className="cursor-pointer transition-colors hover:bg-[#F2F9FE] dark:hover:bg-muted/40"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <p className="font-medium text-foreground">
                          {job.name}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                          {job.target} · {job.service} · {job.environment}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <code className="rounded border border-[#CFEAFB] bg-[#F2F9FE] px-2 py-0.5 font-mono text-xs font-medium text-[#0B4F9C] dark:border-border dark:bg-muted dark:text-foreground">
                          {job.schedule}
                        </code>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/90">
                          <Building2 className="size-3.5 text-[#0A84D6]" />
                          {job.client}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            job.state === "active" || job.state === "running"
                              ? "border-sky-200 bg-[#E8F5FE] text-[#0A6AC0] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300"
                              : "border-slate-200 bg-slate-100 text-slate-600 dark:border-border dark:bg-muted dark:text-muted-foreground"
                          }`}
                        >
                          {job.state === "active" || job.state === "running" ? (
                            <Play className="size-2.5" />
                          ) : (
                            <Pause className="size-2.5" />
                          )}
                          {job.state}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${st.cls}`}
                        >
                          <span className={`size-1.5 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 font-medium tabular-nums">
                        {job.lastDurationMs !== null
                          ? `${job.lastDurationMs} ms`
                          : "—"}
                      </td>
                      <td className="py-3.5 pl-3 pr-5">
                        <div className="flex h-6 items-end justify-end gap-0.5">
                          {job.runs.map((h, i) => (
                            <span
                              key={i}
                              className={`w-1 rounded-sm ${
                                job.status === "failed"
                                  ? "bg-red-400"
                                  : job.status === "paused"
                                    ? "bg-amber-400"
                                    : "bg-[#5BB5F5]"
                              }`}
                              style={{ height: `${h}%` }}
                            />
                          ))}
                        </div>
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
              {filteredJobs.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
            </strong>
            –
            <strong className="text-foreground">
              {Math.min(safePage * PAGE_SIZE, filteredJobs.length)}
            </strong>{" "}
            of{" "}
            <strong className="text-foreground">{filteredJobs.length}</strong>{" "}
            cron jobs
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

      {/* Cron Job Details Modal */}
      <Modal
        open={Boolean(selectedJob)}
        onClose={() => setActiveJobId(null)}
        title={selectedJob?.name ?? "Cron Job Details"}
        description={
          selectedJob
            ? `Schedule ${selectedJob.schedule} · ${selectedJob.environment}`
            : undefined
        }
        footer={
          selectedJob && (
            <>
              <button
                type="button"
                disabled={togglingJobId === selectedJob.id}
                onClick={() => void toggleJobState(selectedJob)}
                className="mr-auto inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CFEAFB] bg-white px-3.5 text-xs font-semibold text-[#0B4F9C] transition-colors hover:bg-[#F2F9FE] disabled:opacity-60 dark:border-border dark:bg-card dark:text-foreground"
              >
                {togglingJobId === selectedJob.id && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                {selectedJob.state === "active" ? "Pause Job" : "Activate Job"}
              </button>
              <button
                type="button"
                onClick={() => setActiveJobId(null)}
                className="h-9 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
              >
                Close
              </button>
            </>
          )
        }
      >
        {selectedJob && (
          <div className="space-y-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Description
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {selectedJob.description}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[#E8F5FE] bg-[#F2F9FE]/60 p-3.5 text-xs dark:border-border dark:bg-muted/30">
              <div>
                <dt className="text-muted-foreground">Client Name</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {selectedJob.client}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Service &amp; Target</dt>
                <dd className="mt-0.5 font-mono text-foreground">
                  {selectedJob.service} · {selectedJob.target}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last Run</dt>
                <dd className="mt-0.5 font-mono text-foreground tabular-nums">
                  {selectedJob.lastRun}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Next Run</dt>
                <dd className="mt-0.5 font-mono text-foreground tabular-nums">
                  {selectedJob.nextRun}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">State &amp; Status</dt>
                <dd className="mt-0.5 font-mono font-semibold uppercase text-[#0A84D6]">
                  {selectedJob.state} · {statusStyle[selectedJob.status].label}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Created On</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1 font-mono text-foreground tabular-nums">
                  <Calendar className="size-3 text-[#0A84D6]" />
                  {selectedJob.createdOn}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Add Cron Job Modal */}
      <Modal
        open={isAddOpen}
        onClose={() => {
          if (isSubmitting) return;
          setIsAddOpen(false);
          setFieldErrors({});
        }}
        title="Add Cron Job"
        description="Configure a recurring worker schedule and assign it to a client integration."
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
              form="add-cron-form"
              disabled={isSubmitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
              {isSubmitting ? "Creating..." : "Save Job"}
            </button>
          </>
        }
      >
        <form
          id="add-cron-form"
          onSubmit={(e) => void handleAddJob(e)}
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

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Job Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={isSubmitting}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError("name");
                }}
                placeholder="e.g. Daily Invoice Digest"
                aria-invalid={Boolean(fieldErrors.name)}
                className={`${inputCls} ${fieldErrors.name ? errorInputCls : ""}`}
              />
              {fieldErrors.name && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.name}
                </p>
              )}
            </div>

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
                  clearError("client");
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
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Cron Expression <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={isSubmitting}
                value={schedule}
                onChange={(e) => {
                  setSchedule(e.target.value);
                  clearError("schedule");
                }}
                placeholder="*/15 * * * *"
                aria-invalid={Boolean(fieldErrors.schedule)}
                className={`${inputCls} font-mono ${fieldErrors.schedule ? errorInputCls : ""}`}
              />
              {fieldErrors.schedule && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.schedule}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Worker / Endpoint Target <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={isSubmitting}
                value={target}
                onChange={(e) => {
                  setTarget(e.target.value);
                  clearError("target");
                }}
                placeholder="/jobs/invoices/digest"
                aria-invalid={Boolean(fieldErrors.target)}
                className={`${inputCls} font-mono ${fieldErrors.target ? errorInputCls : ""}`}
              />
              {fieldErrors.target && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.target}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Service <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={isSubmitting}
                value={service}
                onChange={(e) => {
                  setService(e.target.value);
                  clearError("service");
                }}
                placeholder="e.g. Billing Engine"
                aria-invalid={Boolean(fieldErrors.service)}
                className={`${inputCls} ${fieldErrors.service ? errorInputCls : ""}`}
              />
              {fieldErrors.service && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.service}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Environment
              </label>
              <Select
                value={environment}
                disabled={isSubmitting}
                onValueChange={(val) => {
                  if (val !== null) {
                    setEnvironment(val as Environment);
                    clearError("environment");
                  }
                }}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Production">Production</SelectItem>
                  <SelectItem value="Staging">Staging</SelectItem>
                  <SelectItem value="Development">Development</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">State</label>
              <Select
                value={state}
                disabled={isSubmitting}
                onValueChange={(val) => {
                  if (val !== null) {
                    setState(val as JobState);
                    clearError("state");
                  }
                }}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="idle">Idle</SelectItem>
                  <SelectItem value="running">Running</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Status</label>
              <Select
                value={status}
                disabled={isSubmitting}
                onValueChange={(val) => {
                  if (val !== null) {
                    const nextStatus = val as JobStatus;
                    setStatus(nextStatus);
                    clearError("status");
                    if (nextStatus === "failed") {
                      clearError("duration");
                    }
                  }
                }}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="operational">Operational</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Last Duration (ms){" "}
                {status !== "failed" && <span className="text-red-500">*</span>}
              </label>
              <input
                type="number"
                min={1}
                max={3600000}
                disabled={isSubmitting || status === "failed"}
                value={status === "failed" ? "" : durationInput}
                onChange={(e) => {
                  setDurationInput(e.target.value);
                  clearError("duration");
                }}
                placeholder={status === "failed" ? "N/A" : "250"}
                aria-invalid={Boolean(fieldErrors.duration)}
                className={`${inputCls} ${fieldErrors.duration ? errorInputCls : ""}`}
              />
              {fieldErrors.duration && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {fieldErrors.duration}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              disabled={isSubmitting}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearError("description");
              }}
              placeholder="What this scheduled job processes, retry rules, or client impact..."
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