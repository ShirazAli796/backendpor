"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  Check,
  Globe,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Shield,
  Users,
  Webhook,
  X,
} from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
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

type ApiVersion = "v2.14 (Latest)" | "v2.12 (LTS)" | "v2.0 (Legacy)";
type Region =
  | "eu-central-1 (Frankfurt)"
  | "us-east-1 (N. Virginia)"
  | "ap-south-1 (Mumbai)";
type RetryPolicy =
  | "Exponential (5 attempts)"
  | "Linear (3 attempts)"
  | "Strict (1 attempt)";

type WorkspaceSettingsRecord = {
  id: string;
  workspaceName: string;
  workspaceSlug: string;
  primaryContact: string;
  region: Region;
  apiVersion: ApiVersion;
  retryPolicy: RetryPolicy;
  strictIdempotency: boolean;
  autoPauseFailingWebhooks: boolean;
  enforce2FA: boolean;
  allowedIps: string[];
  slackChannel: string;
  latencyThresholdMs: number;
  alertOnCronFail: boolean;
  alertOnKeyRotate: boolean;
};

type SettingsFormErrors = {
  workspaceName?: string;
  workspaceSlug?: string;
  primaryContact?: string;
  slackChannel?: string;
  latencyThresholdMs?: string;
  allowedIps?: string;
  submit?: string;
};

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CIDR_REGEX =
  /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\/(?:3[0-2]|[12]?\d))?$/;
const SLACK_CHANNEL_REGEX = /^#[a-z0-9_-]{2,80}$/;

const subPages = [
  {
    title: "Credentials",
    desc: "Manage live & test API keys, scopes, and key rotation",
    href: "/settings/api-keys",
    icon: KeyRound,
    badge: "6 active",
  },
  {
    title: "Client Webhooks",
    desc: "Outbound client endpoints, signing secrets & collections",
    href: "/settings/webhooks",
    icon: Webhook,
    badge: "8 endpoints",
  },
  {
    title: "Team & Access",
    desc: "Workspace members, RBAC roles & 2FA enforcement",
    href: "/settings/team",
    icon: Users,
    badge: "6 members",
  },
];

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";

const inputCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-border";

const errorInputCls =
  "border-red-400 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/60";

const selectTriggerCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-border";

export default function SettingsPage() {
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [fetchError, setFetchError] = React.useState<string | null>(null);
  const [savedBanner, setSavedBanner] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<SettingsFormErrors>({});

  // Workspace Profile
  const [workspaceName, setWorkspaceName] = React.useState(
    "Core Integration Hub",
  );
  const [workspaceSlug, setWorkspaceSlug] = React.useState("core-integrations");
  const [primaryContact, setPrimaryContact] = React.useState(
    "ops-integrations@portal.dev",
  );
  const [region, setRegion] = React.useState<Region>(
    "eu-central-1 (Frankfurt)",
  );

  // API & Webhook Defaults
  const [apiVersion, setApiVersion] =
    React.useState<ApiVersion>("v2.14 (Latest)");
  const [retryPolicy, setRetryPolicy] = React.useState<RetryPolicy>(
    "Exponential (5 attempts)",
  );
  const [strictIdempotency, setStrictIdempotency] = React.useState(true);
  const [autoPauseFailingWebhooks, setAutoPauseFailingWebhooks] =
    React.useState(true);

  // Security & IP Allowlist
  const [enforce2FA, setEnforce2FA] = React.useState(true);
  const [ipInput, setIpInput] = React.useState("");
  const [allowedIps, setAllowedIps] = React.useState<string[]>([
    "198.51.100.24/32",
    "203.0.113.0/24",
  ]);
  const [ipError, setIpError] = React.useState<string | null>(null);

  // Alert Routing
  const [slackChannel, setSlackChannel] = React.useState("#ops-integrations");
  const [latencyThresholdMs, setLatencyThresholdMs] = React.useState("800");
  const [alertOnCronFail, setAlertOnCronFail] = React.useState(true);
  const [alertOnKeyRotate, setAlertOnKeyRotate] = React.useState(true);

  const applySettings = React.useCallback((rec: WorkspaceSettingsRecord) => {
    setWorkspaceName(rec.workspaceName);
    setWorkspaceSlug(rec.workspaceSlug);
    setPrimaryContact(rec.primaryContact);
    setRegion(rec.region);
    setApiVersion(rec.apiVersion);
    setRetryPolicy(rec.retryPolicy);
    setStrictIdempotency(Boolean(rec.strictIdempotency));
    setAutoPauseFailingWebhooks(Boolean(rec.autoPauseFailingWebhooks));
    setEnforce2FA(Boolean(rec.enforce2FA));
    setAllowedIps(Array.isArray(rec.allowedIps) ? rec.allowedIps : []);
    setSlackChannel(rec.slackChannel);
    setLatencyThresholdMs(String(rec.latencyThresholdMs ?? 800));
    setAlertOnCronFail(Boolean(rec.alertOnCronFail));
    setAlertOnKeyRotate(Boolean(rec.alertOnKeyRotate));
  }, []);

  const loadSettings = React.useCallback(
    async (opts?: { silent?: boolean }) => {
      const silent = opts?.silent ?? false;
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setFetchError(null);

      try {
        const res = await fetch("/api/settings", {
          method: "GET",
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            data?.error || "Failed to load workspace settings from database.",
          );
        }
        if (data?.settings) {
          applySettings(data.settings as WorkspaceSettingsRecord);
        }
      } catch (err) {
        setFetchError(
          err instanceof Error
            ? err.message
            : "Unable to load workspace settings.",
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [applySettings],
  );

  React.useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const clearFieldError = (field: keyof SettingsFormErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleAddIp = () => {
    const clean = ipInput.trim();
    if (!clean) {
      setIpError("Enter an IPv4 address or CIDR block first.");
      return;
    }
    if (!CIDR_REGEX.test(clean)) {
      setIpError(
        "Enter a valid IPv4 address or CIDR block (e.g. 203.0.113.10/32).",
      );
      return;
    }
    if (allowedIps.includes(clean)) {
      setIpError("This IP or CIDR range is already in the allowlist.");
      return;
    }
    setAllowedIps((prev) => [...prev, clean]);
    setIpInput("");
    setIpError(null);
    clearFieldError("allowedIps");
  };

  const handleRemoveIp = (ip: string) => {
    setAllowedIps((prev) => prev.filter((item) => item !== ip));
  };

  const validateSettings = (): SettingsFormErrors => {
    const errors: SettingsFormErrors = {};
    const cleanName = workspaceName.trim();
    const cleanSlug = workspaceSlug.trim().toLowerCase();
    const cleanEmail = primaryContact.trim().toLowerCase();
    const cleanSlack = slackChannel.trim().toLowerCase();
    const thresholdNum = Number(latencyThresholdMs);

    if (!cleanName) {
      errors.workspaceName = "Workspace name is required.";
    } else if (cleanName.length < 2) {
      errors.workspaceName = "Workspace name must be at least 2 characters.";
    } else if (cleanName.length > 100) {
      errors.workspaceName =
        "Workspace name must be 100 characters or fewer.";
    }

    if (!cleanSlug) {
      errors.workspaceSlug = "Workspace slug is required.";
    } else if (!SLUG_REGEX.test(cleanSlug)) {
      errors.workspaceSlug =
        "Use lowercase letters, numbers, and hyphens only (e.g. core-integrations).";
    } else if (cleanSlug.length > 64) {
      errors.workspaceSlug = "Workspace slug must be 64 characters or fewer.";
    }

    if (!cleanEmail) {
      errors.primaryContact = "Engineering contact email is required.";
    } else if (!EMAIL_REGEX.test(cleanEmail)) {
      errors.primaryContact = "Enter a valid email address.";
    }

    if (!cleanSlack) {
      errors.slackChannel = "Slack alert channel is required.";
    } else if (!SLACK_CHANNEL_REGEX.test(cleanSlack)) {
      errors.slackChannel =
        "Channel must start with '#' and use lowercase letters, numbers, or hyphens.";
    }

    if (
      !latencyThresholdMs.trim() ||
      !Number.isFinite(thresholdNum) ||
      thresholdNum < 50 ||
      thresholdNum > 60_000
    ) {
      errors.latencyThresholdMs =
        "Threshold must be between 50 and 60,000 ms.";
    }

    const invalidIp = allowedIps.find((ip) => !CIDR_REGEX.test(ip));
    if (invalidIp) {
      errors.allowedIps = `Invalid allowlist entry: ${invalidIp}`;
    }

    return errors;
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const errors = validateSettings();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSavedBanner(false);
      return;
    }

    setIsSaving(true);
    setFieldErrors({});
    setSavedBanner(false);

    try {
      const payload = {
        workspaceName: workspaceName.trim(),
        workspaceSlug: workspaceSlug.trim().toLowerCase(),
        primaryContact: primaryContact.trim().toLowerCase(),
        region,
        apiVersion,
        retryPolicy,
        strictIdempotency,
        autoPauseFailingWebhooks,
        enforce2FA,
        allowedIps,
        slackChannel: slackChannel.trim().toLowerCase(),
        latencyThresholdMs: Math.round(Number(latencyThresholdMs)),
        alertOnCronFail,
        alertOnKeyRotate,
      };

      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setFieldErrors({
          submit: data?.error || "Failed to save workspace settings.",
        });
        return;
      }

      if (data?.settings) {
        applySettings(data.settings as WorkspaceSettingsRecord);
      }

      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    } catch (err) {
      setFieldErrors({
        submit:
          err instanceof Error
            ? err.message
            : "Network error while saving settings.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSaveSettings(e)}
      noValidate
      className="space-y-8"
    >
      {/* Header + Refresh + Save Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
            Workspace Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Configure default API versions, webhook retry policies, IP
            allowlists, and incident alert routing.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            disabled={isLoading || isRefreshing || isSaving}
            onClick={() => void loadSettings({ silent: true })}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#CFEAFB] bg-white px-3 text-xs font-medium text-[#0B4F9C] transition-colors hover:bg-[#E8F5FE] disabled:cursor-not-allowed disabled:opacity-60 dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-muted"
          >
            <RefreshCw
              className={`size-3.5 ${isRefreshing ? "animate-spin text-[#0A84D6]" : ""}`}
            />
            {isRefreshing ? "Syncing..." : "Refresh"}
          </button>

          <button
            type="submit"
            disabled={isLoading || isSaving}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4F9C] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSaving ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Saving...
              </>
            ) : savedBanner ? (
              <>
                <Check className="size-4" />
                Settings Saved
              </>
            ) : (
              <>
                <Save className="size-3.5" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>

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
            onClick={() => void loadSettings()}
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-red-300 bg-white px-2.5 font-semibold text-red-700 hover:bg-red-50 dark:border-red-500/40 dark:bg-card dark:text-red-200"
          >
            Try again
          </button>
        </div>
      )}

      {fieldErrors.submit && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50/80 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-500/40 dark:bg-red-950/20 dark:text-red-300"
        >
          <AlertCircle className="size-4 shrink-0" />
          <span>{fieldErrors.submit}</span>
        </div>
      )}

      {savedBanner && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400">
          Workspace configuration saved to PostgreSQL and active across your
          portal.
        </div>
      )}

      {/* Settings Sub-navigation Cards */}
      <section className="grid gap-4 md:grid-cols-3">
        {subPages.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`group flex items-start gap-4 p-5 transition-all hover:-translate-y-0.5 hover:border-[#5BB5F5] hover:shadow-md hover:shadow-[#0A84D6]/10 ${card}`}
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0B4F9C] to-[#1EA7E8] text-white shadow-sm">
              <item.icon className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold group-hover:text-[#0A84D6]">
                  {item.title}
                </p>
                <span className="rounded-full bg-[#E8F5FE] px-2 py-0.5 font-mono text-[10px] font-medium text-[#0A6AC0] dark:bg-sky-500/15 dark:text-sky-300">
                  {item.badge}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{item.desc}</p>
            </div>
            <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-[#1EA7E8] opacity-0 transition group-hover:opacity-100" />
          </Link>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* General Workspace Profile */}
        <section className={card}>
          <header className="flex items-center gap-2.5 border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0A84D6] dark:bg-sky-500/15 dark:text-sky-300">
              <Globe className="size-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold">General &amp; Region</h2>
              <p className="text-xs text-muted-foreground">
                Workspace identity and primary data residency region
              </p>
            </div>
          </header>

          <div className="space-y-4 p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Workspace Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isLoading || isSaving}
                  value={workspaceName}
                  onChange={(e) => {
                    setWorkspaceName(e.target.value);
                    clearFieldError("workspaceName");
                  }}
                  aria-invalid={Boolean(fieldErrors.workspaceName)}
                  className={`${inputCls} ${fieldErrors.workspaceName ? errorInputCls : ""}`}
                />
                {fieldErrors.workspaceName && (
                  <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                    {fieldErrors.workspaceName}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Workspace Slug <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isLoading || isSaving}
                  value={workspaceSlug}
                  onChange={(e) => {
                    setWorkspaceSlug(e.target.value);
                    clearFieldError("workspaceSlug");
                  }}
                  aria-invalid={Boolean(fieldErrors.workspaceSlug)}
                  className={`${inputCls} font-mono ${fieldErrors.workspaceSlug ? errorInputCls : ""}`}
                />
                {fieldErrors.workspaceSlug && (
                  <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                    {fieldErrors.workspaceSlug}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Engineering Contact Email{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  disabled={isLoading || isSaving}
                  value={primaryContact}
                  onChange={(e) => {
                    setPrimaryContact(e.target.value);
                    clearFieldError("primaryContact");
                  }}
                  aria-invalid={Boolean(fieldErrors.primaryContact)}
                  className={`${inputCls} ${fieldErrors.primaryContact ? errorInputCls : ""}`}
                />
                {fieldErrors.primaryContact && (
                  <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                    {fieldErrors.primaryContact}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Primary Gateway Region
                </label>
                <Select
                  value={region}
                  disabled={isLoading || isSaving}
                  onValueChange={(val) => {
                    if (val !== null) setRegion(val as Region);
                  }}
                >
                  <SelectTrigger className={selectTriggerCls}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="eu-central-1 (Frankfurt)">
                      eu-central-1 (Frankfurt)
                    </SelectItem>
                    <SelectItem value="us-east-1 (N. Virginia)">
                      us-east-1 (N. Virginia)
                    </SelectItem>
                    <SelectItem value="ap-south-1 (Mumbai)">
                      ap-south-1 (Mumbai)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </section>

        {/* API & Webhook Runtime Policy */}
        <section className={card}>
          <header className="flex items-center gap-2.5 border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0A84D6] dark:bg-sky-500/15 dark:text-sky-300">
              <Webhook className="size-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold">
                API &amp; Webhook Defaults
              </h2>
              <p className="text-xs text-muted-foreground">
                Default schema version and outbound delivery retry behavior
              </p>
            </div>
          </header>

          <div className="space-y-4 p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Default API Version
                </label>
                <Select
                  value={apiVersion}
                  disabled={isLoading || isSaving}
                  onValueChange={(val) => {
                    if (val !== null) setApiVersion(val as ApiVersion);
                  }}
                >
                  <SelectTrigger className={selectTriggerCls}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="v2.14 (Latest)">
                      v2.14 (Latest)
                    </SelectItem>
                    <SelectItem value="v2.12 (LTS)">v2.12 (LTS)</SelectItem>
                    <SelectItem value="v2.0 (Legacy)">v2.0 (Legacy)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Webhook Retry Schedule
                </label>
                <Select
                  value={retryPolicy}
                  disabled={isLoading || isSaving}
                  onValueChange={(val) => {
                    if (val !== null) setRetryPolicy(val as RetryPolicy);
                  }}
                >
                  <SelectTrigger className={selectTriggerCls}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Exponential (5 attempts)">
                      Exponential (5 attempts)
                    </SelectItem>
                    <SelectItem value="Linear (3 attempts)">
                      Linear (3 attempts)
                    </SelectItem>
                    <SelectItem value="Strict (1 attempt)">
                      Strict (1 attempt)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#E8F5FE] bg-[#F2F9FE]/50 px-3.5 py-2.5 dark:border-border dark:bg-muted/30">
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Require Idempotency-Key on POST mutations
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Reject duplicate payment or order writes without a key
                  </p>
                </div>
                <Checkbox
                  checked={strictIdempotency}
                  disabled={isLoading || isSaving}
                  onCheckedChange={(checked) =>
                    setStrictIdempotency(checked === true)
                  }
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#E8F5FE] bg-[#F2F9FE]/50 px-3.5 py-2.5 dark:border-border dark:bg-muted/30">
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Auto-pause failing client webhooks
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Pause dispatch after 50 consecutive 5xx/timeout responses
                  </p>
                </div>
                <Checkbox
                  checked={autoPauseFailingWebhooks}
                  disabled={isLoading || isSaving}
                  onCheckedChange={(checked) =>
                    setAutoPauseFailingWebhooks(checked === true)
                  }
                />
              </label>
            </div>
          </div>
        </section>

        {/* Security & IP Allowlist */}
        <section className={card}>
          <header className="flex items-center gap-2.5 border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0A84D6] dark:bg-sky-500/15 dark:text-sky-300">
              <Shield className="size-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold">
                Security &amp; IP Allowlist
              </h2>
              <p className="text-xs text-muted-foreground">
                Restrict live secret key usage and enforce workspace 2FA
              </p>
            </div>
          </header>

          <div className="space-y-4 p-5">
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#E8F5FE] bg-[#F2F9FE]/50 px-3.5 py-2.5 dark:border-border dark:bg-muted/30">
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Enforce Two-Factor Authentication (2FA)
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Required for all members who view or rotate live secrets
                </p>
              </div>
              <Checkbox
                checked={enforce2FA}
                disabled={isLoading || isSaving}
                onCheckedChange={(checked) => setEnforce2FA(checked === true)}
              />
            </label>

            <div>
              <label className="mb-1.5 block text-xs font-medium">
                Allowed Egress / Admin CIDR Blocks
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={isLoading || isSaving}
                  value={ipInput}
                  onChange={(e) => {
                    setIpInput(e.target.value);
                    setIpError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddIp();
                    }
                  }}
                  placeholder="e.g. 203.0.113.42/32"
                  aria-invalid={Boolean(ipError || fieldErrors.allowedIps)}
                  className={`${inputCls} font-mono ${
                    ipError || fieldErrors.allowedIps ? errorInputCls : ""
                  }`}
                />
                <button
                  type="button"
                  disabled={isLoading || isSaving}
                  onClick={handleAddIp}
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[#CFEAFB] bg-[#F2F9FE] px-3 text-xs font-semibold text-[#0B4F9C] transition-colors hover:bg-[#E8F5FE] disabled:opacity-60 dark:border-border dark:bg-muted dark:text-foreground"
                >
                  <Plus className="size-3.5" />
                  Add
                </button>
              </div>
              {(ipError || fieldErrors.allowedIps) && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {ipError || fieldErrors.allowedIps}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                {allowedIps.map((ip) => (
                  <span
                    key={ip}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#CFEAFB] bg-[#F2F9FE] px-2.5 py-1 font-mono text-xs text-[#0B4F9C] dark:border-border dark:bg-muted dark:text-foreground"
                  >
                    {ip}
                    <button
                      type="button"
                      disabled={isLoading || isSaving}
                      onClick={() => handleRemoveIp(ip)}
                      aria-label={`Remove ${ip}`}
                      className="rounded text-muted-foreground hover:text-red-600 disabled:opacity-50"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Alert & Incident Routing */}
        <section className={card}>
          <header className="flex items-center gap-2.5 border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0A84D6] dark:bg-sky-500/15 dark:text-sky-300">
              <Bell className="size-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold">
                Incident &amp; SLA Alerting
              </h2>
              <p className="text-xs text-muted-foreground">
                Thresholds and channels for degraded endpoints or failed jobs
              </p>
            </div>
          </header>

          <div className="space-y-4 p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Slack Alert Channel <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isLoading || isSaving}
                  value={slackChannel}
                  onChange={(e) => {
                    setSlackChannel(e.target.value);
                    clearFieldError("slackChannel");
                  }}
                  aria-invalid={Boolean(fieldErrors.slackChannel)}
                  className={`${inputCls} font-mono ${fieldErrors.slackChannel ? errorInputCls : ""}`}
                />
                {fieldErrors.slackChannel && (
                  <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                    {fieldErrors.slackChannel}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  p95 Latency Threshold (ms){" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={50}
                  max={60000}
                  disabled={isLoading || isSaving}
                  value={latencyThresholdMs}
                  onChange={(e) => {
                    setLatencyThresholdMs(e.target.value);
                    clearFieldError("latencyThresholdMs");
                  }}
                  aria-invalid={Boolean(fieldErrors.latencyThresholdMs)}
                  className={`${inputCls} font-mono ${fieldErrors.latencyThresholdMs ? errorInputCls : ""}`}
                />
                {fieldErrors.latencyThresholdMs && (
                  <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                    {fieldErrors.latencyThresholdMs}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#E8F5FE] bg-[#F2F9FE]/50 px-3.5 py-2.5 dark:border-border dark:bg-muted/30">
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Alert on consecutive cron job failures
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Notify on-call engineer after 2 consecutive worker errors
                  </p>
                </div>
                <Checkbox
                  checked={alertOnCronFail}
                  disabled={isLoading || isSaving}
                  onCheckedChange={(checked) =>
                    setAlertOnCronFail(checked === true)
                  }
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#E8F5FE] bg-[#F2F9FE]/50 px-3.5 py-2.5 dark:border-border dark:bg-muted/30">
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Audit alert on live key creation or rotation
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Post security notice whenever live credentials change
                  </p>
                </div>
                <Checkbox
                  checked={alertOnKeyRotate}
                  disabled={isLoading || isSaving}
                  onCheckedChange={(checked) =>
                    setAlertOnKeyRotate(checked === true)
                  }
                />
              </label>
            </div>
          </div>
        </section>
      </div>
    </form>
  );
}