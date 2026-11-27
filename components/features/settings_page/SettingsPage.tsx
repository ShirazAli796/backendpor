"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  Check,
  Globe,
  KeyRound,
  Plus,
  Save,
  Shield,
  Users,
  Webhook,
  X,
} from "lucide-react";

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

type ApiVersion = "v2.14 (Latest)" | "v2.12 (LTS)" | "v2.0 (Legacy)";
type Region =
  | "eu-central-1 (Frankfurt)"
  | "us-east-1 (N. Virginia)"
  | "ap-south-1 (Mumbai)";
type RetryPolicy =
  | "Exponential (5 attempts)"
  | "Linear (3 attempts)"
  | "Strict (1 attempt)";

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
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

const selectTriggerCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

export default function SettingsPage() {
  const [isLoading, setIsLoading] = React.useState(true);
  const [savedBanner, setSavedBanner] = React.useState(false);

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

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleAddIp = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = ipInput.trim();
    if (!clean) return;
    if (!/^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/.test(clean)) {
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
  };

  const handleRemoveIp = (ip: string) => {
    setAllowedIps((prev) => prev.filter((item) => item !== ip));
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  if (isLoading) {
    return <PortalLoading withShell={false} />;
  }

  return (
    <form onSubmit={handleSaveSettings} className="space-y-8">
      {/* Header + Save Button */}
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

        <button
          type="submit"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4F9C] sm:self-auto"
        >
          {savedBanner ? (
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

      {savedBanner && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400">
          Workspace configuration updated and propagated across active gateway
          nodes.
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
                  Workspace Name
                </label>
                <input
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Workspace Slug
                </label>
                <input
                  type="text"
                  value={workspaceSlug}
                  onChange={(e) => setWorkspaceSlug(e.target.value)}
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Engineering Contact Email
                </label>
                <input
                  type="email"
                  value={primaryContact}
                  onChange={(e) => setPrimaryContact(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Primary Gateway Region
                </label>
                <Select
                  value={region}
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
                <input
                  type="checkbox"
                  checked={strictIdempotency}
                  onChange={(e) => setStrictIdempotency(e.target.checked)}
                  className="size-4 accent-[#0A84D6]"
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
                <input
                  type="checkbox"
                  checked={autoPauseFailingWebhooks}
                  onChange={(e) =>
                    setAutoPauseFailingWebhooks(e.target.checked)
                  }
                  className="size-4 accent-[#0A84D6]"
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
              <input
                type="checkbox"
                checked={enforce2FA}
                onChange={(e) => setEnforce2FA(e.target.checked)}
                className="size-4 accent-[#0A84D6]"
              />
            </label>

            <div>
              <label className="mb-1.5 block text-xs font-medium">
                Allowed Egress / Admin CIDR Blocks
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={ipInput}
                  onChange={(e) => {
                    setIpInput(e.target.value);
                    setIpError(null);
                  }}
                  placeholder="e.g. 203.0.113.42/32"
                  className={`${inputCls} font-mono`}
                />
                <button
                  type="button"
                  onClick={handleAddIp}
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[#CFEAFB] bg-[#F2F9FE] px-3 text-xs font-semibold text-[#0B4F9C] transition-colors hover:bg-[#E8F5FE] dark:border-border dark:bg-muted dark:text-foreground"
                >
                  <Plus className="size-3.5" />
                  Add
                </button>
              </div>
              {ipError && (
                <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {ipError}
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
                      onClick={() => handleRemoveIp(ip)}
                      aria-label={`Remove ${ip}`}
                      className="rounded text-muted-foreground hover:text-red-600"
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
                  Slack Alert Channel
                </label>
                <input
                  type="text"
                  value={slackChannel}
                  onChange={(e) => setSlackChannel(e.target.value)}
                  className={`${inputCls} font-mono`}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  p95 Latency Threshold (ms)
                </label>
                <input
                  type="number"
                  min={50}
                  value={latencyThresholdMs}
                  onChange={(e) => setLatencyThresholdMs(e.target.value)}
                  className={`${inputCls} font-mono`}
                />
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
                <input
                  type="checkbox"
                  checked={alertOnCronFail}
                  onChange={(e) => setAlertOnCronFail(e.target.checked)}
                  className="size-4 accent-[#0A84D6]"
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
                <input
                  type="checkbox"
                  checked={alertOnKeyRotate}
                  onChange={(e) => setAlertOnKeyRotate(e.target.checked)}
                  className="size-4 accent-[#0A84D6]"
                />
              </label>
            </div>
          </div>
        </section>
      </div>
    </form>
  );
}
