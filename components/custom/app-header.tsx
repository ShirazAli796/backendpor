"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Check,
  CreditCard,
  ExternalLink,
  Home,
  KeyRound,
  Search,
  Settings,
  ShieldCheck,
  Terminal,
  Users,
  Webhook,
} from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

const ACRONYMS = new Set(["api", "sdk", "sso", "ui", "id"]);

const toTitle = (segment: string) =>
  segment
    .split("-")
    .map((w) =>
      ACRONYMS.has(w.toLowerCase())
        ? w.toUpperCase()
        : w.charAt(0).toUpperCase() + w.slice(1),
    )
    .join(" ");

/* ---------- Settings Configuration ---------- */

type SettingsItem = {
  title: string;
  description: string;
  href: string;
  icon: React.ElementType;
  shortcut?: string;
};

const workspaceSettings: SettingsItem[] = [
  {
    title: "General & Organization",
    description: "Workspace profile, region, and defaults",
    href: "/settings",
    icon: Settings,
    shortcut: "G S",
  },
  {
    title: "Team & RBAC",
    description: "Members, roles, and SSO enforcement",
    href: "/settings/team",
    icon: Users,
    shortcut: "G T",
  },
  {
    title: "Billing & Quotas",
    description: "Usage limits, invoices, and plan",
    href: "/settings/billing",
    icon: CreditCard,
  },
];

const developerSettings: SettingsItem[] = [
  {
    title: "API Keys",
    description: "Manage secret & publishable tokens",
    href: "/settings/api-keys",
    icon: KeyRound,
    shortcut: "G K",
  },
  {
    title: "Webhooks",
    description: "Endpoints, signing secrets & retries",
    href: "/settings/webhooks",
    icon: Webhook,
    shortcut: "G W",
  },
  {
    title: "Audit Logs",
    description: "Security events and access trail",
    href: "/settings/audit-logs",
    icon: ShieldCheck,
  },
];

/* ---------- Notifications / System Events ---------- */

type Severity = "critical" | "resolved" | "info";

type SystemEvent = {
  id: string;
  title: string;
  detail: string;
  resource: string;
  timestamp: string;
  href: string;
  severity: Severity;
  unread: boolean;
};

const severityMeta: Record<
  Severity,
  { dot: string; badge: string; label: string }
> = {
  critical: {
    dot: "bg-amber-500 ring-4 ring-amber-500/15",
    badge:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400",
    label: "DEGRADED",
  },
  resolved: {
    dot: "bg-emerald-500 ring-4 ring-emerald-500/15",
    badge:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400",
    label: "RECOVERED",
  },
  info: {
    dot: "bg-[#0A84D6] ring-4 ring-[#0A84D6]/15",
    badge:
      "border-[#CFEAFB] bg-[#F2F9FE] text-[#0A84D6] dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-400",
    label: "RELEASE",
  },
};

const initialEvents: SystemEvent[] = [
  {
    id: "evt_01",
    title: "Elevated p95 latency detected",
    detail: "Response time exceeded 800ms threshold for 6m.",
    resource: "POST /v2/payments",
    timestamp: "14:18 UTC",
    href: "/api-monitoring",
    severity: "critical",
    unread: true,
  },
  {
    id: "evt_02",
    title: "Webhook queue drained",
    detail: "1,420 pending payloads delivered with 200 OK.",
    resource: "whsec_live_99a",
    timestamp: "13:50 UTC",
    href: "/api-monitoring",
    severity: "resolved",
    unread: true,
  },
  {
    id: "evt_03",
    title: "OpenAPI schema v2.14 published",
    detail: "Added idempotency headers to batch endpoints.",
    resource: "docs/v2.14",
    timestamp: "12:04 UTC",
    href: "/documents",
    severity: "info",
    unread: false,
  },
];

const iconButton =
  "relative flex size-8 items-center justify-center rounded-md border border-[#CFEAFB] bg-white text-slate-600 outline-none transition-colors hover:border-[#93D2FA] hover:bg-[#F2F9FE] hover:text-[#0A84D6] focus-visible:ring-2 focus-visible:ring-[#1EA7E8]/40 data-[popup-open]:border-[#93D2FA] data-[popup-open]:bg-[#F2F9FE] data-[popup-open]:text-[#0A84D6] dark:border-border dark:bg-background dark:text-muted-foreground dark:hover:text-foreground";

export function AppHeader() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const [events, setEvents] = React.useState(initialEvents);
  const [filter, setFilter] = React.useState<"all" | "unread">("all");

  const unreadCount = events.filter((e) => e.unread).length;
  const visibleEvents =
    filter === "unread" ? events.filter((e) => e.unread) : events;

  const markAllRead = () =>
    setEvents((prev) => prev.map((e) => ({ ...e, unread: false })));

  const markOneRead = (id: string) =>
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, unread: false } : e)),
    );

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-[#CFEAFB]/80 bg-white/85 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-white/65 dark:border-border dark:bg-background/85">
      <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-[#0A84D6]" />
      <Separator orientation="vertical" className="mr-2 h-4" />

      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem className="hidden sm:inline-flex">
            <BreadcrumbLink render={<Link href="/dashboard" />}>
              <Home className="size-3.5" />
            </BreadcrumbLink>
          </BreadcrumbItem>
          {segments.length > 0 && (
            <BreadcrumbSeparator className="hidden sm:block" />
          )}
          {segments.map((segment, i) => {
            const href = "/" + segments.slice(0, i + 1).join("/");
            const isLast = i === segments.length - 1;

            return (
              <React.Fragment key={href}>
                <BreadcrumbItem>
                  {isLast ? (
                    <BreadcrumbPage className="font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
                      {toTitle(segment)}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink render={<Link href={href} />}>
                      {toTitle(segment)}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!isLast && <BreadcrumbSeparator />}
              </React.Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>

      {/* Right side actions */}
      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          className="hidden h-8 w-64 items-center gap-2 rounded-md border border-[#CFEAFB] bg-[#F2F9FE]/70 px-2.5 text-xs text-muted-foreground transition-colors hover:border-[#5BB5F5] hover:bg-[#E8F5FE]/70 md:flex dark:border-border dark:bg-muted/40"
        >
          <Search className="size-3.5 text-[#0A84D6]" />
          <span>Search</span>
          <kbd className="ml-auto rounded border border-[#CFEAFB] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-500 dark:border-border dark:bg-background">
            ⌘K
          </kbd>
        </button>

        {/* System Events / Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label="System events and notifications"
                className={iconButton}
              />
            }
          >
            <Bell className="size-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0A84D6] px-1 font-mono text-[10px] font-semibold tabular-nums text-white ring-2 ring-white dark:ring-background">
                {unreadCount}
              </span>
            )}
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-[380px] rounded-lg border-[#CFEAFB] p-0 shadow-lg shadow-slate-900/5 dark:border-border"
          >
            {/* Header & Filter Tabs */}
            <div className="flex items-center justify-between border-b border-border/60 px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold tracking-tight text-foreground">
                  Activity & Alerts
                </span>
                <div className="flex items-center rounded-md bg-muted p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    className={`rounded px-2 py-0.5 font-medium transition-colors ${
                      filter === "all"
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter("unread")}
                    className={`rounded px-2 py-0.5 font-medium transition-colors ${
                      filter === "unread"
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Unread ({unreadCount})
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={markAllRead}
                disabled={unreadCount === 0}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0A84D6] transition-opacity hover:underline disabled:pointer-events-none disabled:opacity-40"
              >
                <Check className="size-3" />
                Mark read
              </button>
            </div>

            {/* Event Stream */}
            <div className="max-h-80 divide-y divide-border/50 overflow-y-auto">
              {visibleEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <p className="text-xs font-medium text-foreground">
                    No unread alerts
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    All system events have been acknowledged.
                  </p>
                </div>
              ) : (
                visibleEvents.map((evt) => {
                  const meta = severityMeta[evt.severity];
                  return (
                    <DropdownMenuItem
                      key={evt.id}
                      onClick={() => markOneRead(evt.id)}
                      render={<Link href={evt.href} />}
                      className={`flex cursor-pointer items-start gap-3 rounded-none px-3.5 py-3 transition-colors focus:bg-[#F2F9FE]/70 dark:focus:bg-muted/50 ${
                        evt.unread ? "bg-[#F2F9FE]/35 dark:bg-sky-950/10" : ""
                      }`}
                    >
                      {/* Status Indicator Dot */}
                      <span
                        className={`mt-1.5 size-2 shrink-0 rounded-full ${meta.dot}`}
                      />

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`truncate text-xs ${
                              evt.unread
                                ? "font-semibold text-foreground"
                                : "font-medium text-foreground/85"
                            }`}
                          >
                            {evt.title}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground">
                            {evt.timestamp}
                          </span>
                        </div>

                        <p className="line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                          {evt.detail}
                        </p>

                        <div className="flex items-center gap-1.5 pt-0.5">
                          <span
                            className={`rounded border px-1.5 py-px font-mono text-[9px] font-semibold tracking-wider ${meta.badge}`}
                          >
                            {meta.label}
                          </span>
                          <code className="truncate rounded bg-muted px-1.5 py-px font-mono text-[10px] text-muted-foreground">
                            {evt.resource}
                          </code>
                        </div>
                      </div>
                    </DropdownMenuItem>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-border/60 bg-muted/30 p-1.5">
              <DropdownMenuItem
                render={<Link href="/notifications" />}
                className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium text-[#0A84D6] focus:bg-[#E8F5FE]/70"
              >
                <span>Open event & incident log</span>
                <ExternalLink className="size-3 opacity-70" />
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Settings */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label="Workspace and developer settings"
                className={iconButton}
              />
            }
          >
            <Settings className="size-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-72 rounded-lg border-[#CFEAFB] p-1.5 shadow-lg shadow-slate-900/5 dark:border-border"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Workspace
              </DropdownMenuLabel>
              {workspaceSettings.map((item) => (
                <DropdownMenuItem
                  key={item.href}
                  render={<Link href={item.href} />}
                  className="flex items-start gap-2.5 rounded-md px-2 py-2 focus:bg-[#F2F9FE] dark:focus:bg-muted"
                >
                  <item.icon className="mt-0.5 size-4 shrink-0 text-[#0A84D6]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-foreground">
                        {item.title}
                      </span>
                      {item.shortcut && (
                        <DropdownMenuShortcut className="font-mono text-[10px]">
                          {item.shortcut}
                        </DropdownMenuShortcut>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="my-1.5" />

            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Developer & API
              </DropdownMenuLabel>
              {developerSettings.map((item) => (
                <DropdownMenuItem
                  key={item.href}
                  render={<Link href={item.href} />}
                  className="flex items-start gap-2.5 rounded-md px-2 py-2 focus:bg-[#F2F9FE] dark:focus:bg-muted"
                >
                  <item.icon className="mt-0.5 size-4 shrink-0 text-[#0A84D6]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-foreground">
                        {item.title}
                      </span>
                      {item.shortcut && (
                        <DropdownMenuShortcut className="font-mono text-[10px]">
                          {item.shortcut}
                        </DropdownMenuShortcut>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="my-1.5" />

            {/* Environment Context Footer */}
            <div className="flex items-center justify-between rounded-md bg-muted/50 px-2.5 py-1.5 font-mono text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Terminal className="size-3 text-[#0A84D6]" />
                ENV: PRODUCTION
              </span>
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Operational
              </span>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
