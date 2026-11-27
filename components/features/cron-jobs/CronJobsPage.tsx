"use client";

import * as React from "react";
import {
  Activity,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pause,
  Play,
  Plus,
  Search,
  Timer,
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

type JobStatus = "healthy" | "delayed" | "failed";
type JobState = "active" | "paused";
type Environment = "Production" | "Staging";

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

const PAGE_SIZE = 5;

const stats = [
  {
    label: "Scheduled Jobs",
    value: "18",
    hint: "16 active · 2 paused",
    icon: Timer,
  },
  {
    label: "Avg. Duration",
    value: "420 ms",
    hint: "p95: 1.18 s",
    icon: Clock,
  },
  {
    label: "Executions (24h)",
    value: "14.8k",
    hint: "99.7% completed",
    icon: Activity,
  },
  {
    label: "Success Rate",
    value: "99.72%",
    hint: "Last 7 days",
    icon: CheckCircle2,
  },
];

const initialJobs: CronJob[] = [
  {
    id: "cron-ledger-reconcile",
    name: "Ledger Settlement Reconciler",
    schedule: "*/15 * * * *",
    target: "/jobs/payments/reconcile",
    service: "Payments",
    client: "Northstar Commerce",
    environment: "Production",
    status: "delayed",
    state: "active",
    lastDurationMs: 1840,
    lastRun: "2026-11-28 00:00 UTC",
    nextRun: "2026-11-28 00:15 UTC",
    createdOn: "2026-07-12 09:00 UTC",
    description:
      "Matches authorized payment intents against bank settlement batches and flags discrepancies.",
    runs: [35, 38, 42, 40, 48, 55, 68, 74, 82, 90, 86, 92],
  },
  {
    id: "cron-crm-delta",
    name: "CRM Delta Snapshot Sync",
    schedule: "0 * * * *",
    target: "/jobs/crm/delta-sync",
    service: "CRM Sync",
    client: "Atlas Retail Group",
    environment: "Production",
    status: "healthy",
    state: "active",
    lastDurationMs: 310,
    lastRun: "2026-11-28 00:00 UTC",
    nextRun: "2026-11-28 01:00 UTC",
    createdOn: "2026-06-20 11:30 UTC",
    description:
      "Pulls incremental customer contact updates and syncs account metadata to downstream caches.",
    runs: [32, 30, 34, 31, 29, 33, 30, 32, 28, 31, 30, 29],
  },
  {
    id: "cron-webhook-sweep",
    name: "Stale Webhook Retry Sweeper",
    schedule: "*/5 * * * *",
    target: "/jobs/webhooks/retry-sweep",
    service: "Webhooks",
    client: "Vanguard Logistics",
    environment: "Production",
    status: "healthy",
    state: "active",
    lastDurationMs: 195,
    lastRun: "2026-11-28 00:15 UTC",
    nextRun: "2026-11-28 00:20 UTC",
    createdOn: "2026-08-04 15:10 UTC",
    description:
      "Re-queues timed-out webhook deliveries with jittered backoff up to the maximum retry cap.",
    runs: [25, 28, 30, 26, 24, 27, 29, 25, 26, 28, 24, 25],
  },
  {
    id: "cron-erp-nightly",
    name: "Nightly ERP Stock Export",
    schedule: "0 2 * * *",
    target: "/jobs/erp/nightly-export",
    service: "Legacy ERP",
    client: "Meridian Manufacturing",
    environment: "Production",
    status: "failed",
    state: "paused",
    lastDurationMs: null,
    lastRun: "2026-11-27 02:00 UTC",
    nextRun: "Paused",
    createdOn: "2026-05-18 08:20 UTC",
    description:
      "Generates daily inventory movement CSV bundles and pushes them to the legacy SFTP bridge.",
    runs: [40, 45, 50, 70, 90, 100, 100, 100, 100, 100, 100, 100],
  },
  {
    id: "cron-token-cleanup",
    name: "Expired Session & Token Pruner",
    schedule: "30 3 * * *",
    target: "/jobs/auth/prune-tokens",
    service: "Auth & Keys",
    client: "Harbor FinTech",
    environment: "Production",
    status: "healthy",
    state: "active",
    lastDurationMs: 142,
    lastRun: "2026-11-28 03:30 UTC",
    nextRun: "2026-11-29 03:30 UTC",
    createdOn: "2026-09-01 13:45 UTC",
    description:
      "Deletes revoked API integration tokens and expired temporary session records.",
    runs: [20, 22, 21, 19, 23, 20, 21, 22, 20, 19, 21, 20],
  },
  {
    id: "cron-staging-seed",
    name: "Staging Fixture Reset",
    schedule: "0 0 * * 0",
    target: "/jobs/qa/reset-fixtures",
    service: "Sandbox",
    client: "Atlas Retail Group",
    environment: "Staging",
    status: "healthy",
    state: "active",
    lastDurationMs: 640,
    lastRun: "2026-11-22 00:00 UTC",
    nextRun: "2026-11-29 00:00 UTC",
    createdOn: "2026-10-10 10:00 UTC",
    description:
      "Resets synthetic test orders and webhook payloads every Sunday in the staging environment.",
    runs: [45, 42, 48, 44, 46, 43, 45, 47, 44, 42, 45, 43],
  },
];

const statusStyle: Record<
  JobStatus,
  { label: string; cls: string; dot: string }
> = {
  healthy: {
    label: "Healthy",
    cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  delayed: {
    label: "Delayed",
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
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

const selectTriggerCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

export default function CronJobsPage() {
  const [isLoading, setIsLoading] = React.useState(true);
  const [jobs, setJobs] = React.useState<CronJob[]>(initialJobs);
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
  const [status, setStatus] = React.useState<JobStatus>("healthy");
  const [durationInput, setDurationInput] = React.useState("250");
  const [description, setDescription] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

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

  const toggleJobState = (id: string) => {
    setJobs((prev) =>
      prev.map((job) => {
        if (job.id !== id) return job;
        const nextState: JobState =
          job.state === "active" ? "paused" : "active";
        return {
          ...job,
          state: nextState,
          nextRun: nextState === "paused" ? "Paused" : "2026-11-28 00:30 UTC",
        };
      }),
    );
  };

  const resetForm = () => {
    setName("");
    setSchedule("*/15 * * * *");
    setTarget("");
    setService("");
    setClient("");
    setEnvironment("Production");
    setState("active");
    setStatus("healthy");
    setDurationInput("250");
    setDescription("");
    setFormError(null);
  };

  const handleAddJob = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanSchedule = schedule.trim();
    const cleanTarget = target.trim();
    const cleanService = service.trim();
    const cleanClient = client.trim();
    const cleanDesc = description.trim();

    if (!cleanName || !cleanSchedule || !cleanTarget) {
      setFormError("Please provide a job name, cron schedule, and target.");
      return;
    }
    if (!cleanClient || !cleanService) {
      setFormError("Please enter both a client name and service.");
      return;
    }

    const parsedDuration =
      status === "failed" ? null : Math.max(1, Number(durationInput) || 250);

    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now
      .toISOString()
      .slice(11, 16)} UTC`;

    const newJob: CronJob = {
      id: `cron-${Date.now()}`,
      name: cleanName,
      schedule: cleanSchedule,
      target: cleanTarget,
      service: cleanService,
      client: cleanClient,
      environment,
      status,
      state,
      lastDurationMs: parsedDuration,
      lastRun: stamp,
      nextRun: state === "paused" ? "Paused" : "Scheduled (next tick)",
      createdOn: stamp,
      description:
        cleanDesc ||
        `Scheduled cron job (${cleanSchedule}) for ${cleanClient} on ${cleanService}.`,
      runs:
        status === "failed"
          ? [30, 35, 55, 80, 100, 100, 100, 100, 100, 100, 100, 100]
          : [28, 30, 29, 32, 27, 30, 31, 29, 28, 30, 29, 28],
    };

    setJobs((prev) => [newJob, ...prev]);
    setPage(1);
    setIsAddOpen(false);
    resetForm();
  };

  if (isLoading) {
    return <PortalLoading withShell={false} />;
  }

  return (
    <div className="space-y-8">
      {/* Header + Add Cron Job Button */}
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
              details and toggle active/paused state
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
                <th className="px-3 py-3 font-medium">Health</th>
                <th className="px-3 py-3 font-medium">Duration</th>
                <th className="py-3 pl-3 pr-5 text-right font-medium">
                  Trend (12h)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8F5FE] dark:divide-border">
              {paginatedJobs.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-xs text-muted-foreground"
                  >
                    No cron jobs match &ldquo;{searchQuery}&rdquo;.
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
                          {job.target} · {job.service}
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
                            job.state === "active"
                              ? "border-sky-200 bg-[#E8F5FE] text-[#0A6AC0] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300"
                              : "border-slate-200 bg-slate-100 text-slate-600 dark:border-border dark:bg-muted dark:text-muted-foreground"
                          }`}
                        >
                          {job.state === "active" ? (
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
                                  : job.status === "delayed"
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
                onClick={() => toggleJobState(selectedJob.id)}
                className="mr-auto h-9 rounded-lg border border-[#CFEAFB] bg-white px-3.5 text-xs font-semibold text-[#0B4F9C] transition-colors hover:bg-[#F2F9FE] dark:border-border dark:bg-card dark:text-foreground"
              >
                {selectedJob.state === "active" ? "Pause Job" : "Resume Job"}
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
                <dt className="text-muted-foreground">State &amp; Health</dt>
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
        onClose={() => setIsAddOpen(false)}
        title="Add Cron Job"
        description="Configure a recurring worker schedule and assign it to a client integration."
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
              form="add-cron-form"
              className="h-9 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
            >
              Save Job
            </button>
          </>
        }
      >
        <form id="add-cron-form" onSubmit={handleAddJob} className="space-y-4">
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
              <label className="mb-1 block text-xs font-medium">Job Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Daily Invoice Digest"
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

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Cron Expression
              </label>
              <input
                type="text"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="*/15 * * * *"
                className={`${inputCls} font-mono`}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Worker / Endpoint Target
              </label>
              <input
                type="text"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="/jobs/invoices/digest"
                className={`${inputCls} font-mono`}
                required
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Service</label>
              <input
                type="text"
                value={service}
                onChange={(e) => setService(e.target.value)}
                placeholder="e.g. Billing Engine"
                className={inputCls}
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
                  if (val !== null) setEnvironment(val as Environment);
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

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">State</label>
              <Select
                value={state}
                onValueChange={(val) => {
                  if (val !== null) setState(val as JobState);
                }}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Health</label>
              <Select
                value={status}
                onValueChange={(val) => {
                  if (val !== null) setStatus(val as JobStatus);
                }}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="healthy">Healthy</SelectItem>
                  <SelectItem value="delayed">Delayed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Last Duration (ms)
              </label>
              <input
                type="number"
                min={1}
                disabled={status === "failed"}
                value={status === "failed" ? "" : durationInput}
                onChange={(e) => setDurationInput(e.target.value)}
                placeholder={status === "failed" ? "N/A" : "250"}
                className={`${inputCls} disabled:opacity-50`}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this scheduled job processes, retry rules, or client impact..."
              className="w-full rounded-lg border border-[#CFEAFB] bg-background p-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
