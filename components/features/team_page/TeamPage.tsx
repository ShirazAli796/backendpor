"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Mail,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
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

type TeamRole = "Owner" | "Integration Engineer" | "Read-Only";
type MemberStatus = "active" | "invited";

type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  clientScope: string;
  twoFactor: boolean;
  status: MemberStatus;
  lastActive: string;
};

const PAGE_SIZE = 5;

const stats = [
  {
    label: "Team Members",
    value: "6",
    hint: "5 active · 1 pending invite",
    icon: Users,
  },
  {
    label: "2FA Coverage",
    value: "100%",
    hint: "Enforced across workspace",
    icon: ShieldCheck,
  },
  {
    label: "Integration Engineers",
    value: "4",
    hint: "Can rotate keys & webhooks",
    icon: KeyRound,
  },
  {
    label: "Active Sessions",
    value: "5",
    hint: "SSO & hardware keys",
    icon: UserCheck,
  },
];

const initialMembers: TeamMember[] = [
  {
    id: "mem-1",
    name: "Sheeraz Ahmed",
    email: "sheeraz@portal.dev",
    role: "Owner",
    clientScope: "All Clients",
    twoFactor: true,
    status: "active",
    lastActive: "Online now",
  },
  {
    id: "mem-2",
    name: "Nadia Qureshi",
    email: "nadia@portal.dev",
    role: "Integration Engineer",
    clientScope: "Northstar Commerce, Atlas Retail",
    twoFactor: true,
    status: "active",
    lastActive: "14m ago",
  },
  {
    id: "mem-3",
    name: "Bilal Tariq",
    email: "bilal@portal.dev",
    role: "Integration Engineer",
    clientScope: "Vanguard Logistics, Harbor FinTech",
    twoFactor: true,
    status: "active",
    lastActive: "1h ago",
  },
  {
    id: "mem-4",
    name: "Sara Siddiqui",
    email: "sara@portal.dev",
    role: "Integration Engineer",
    clientScope: "Meridian Manufacturing",
    twoFactor: true,
    status: "active",
    lastActive: "3h ago",
  },
  {
    id: "mem-5",
    name: "Zainab Raza",
    email: "zainab.audit@portal.dev",
    role: "Read-Only",
    clientScope: "All Clients (Audit)",
    twoFactor: true,
    status: "active",
    lastActive: "Yesterday",
  },
  {
    id: "mem-6",
    name: "Usman Farooq",
    email: "usman@portal.dev",
    role: "Integration Engineer",
    clientScope: "All Clients",
    twoFactor: false,
    status: "invited",
    lastActive: "Invite sent 2h ago",
  },
];

const roleBadgeStyle: Record<TeamRole, string> = {
  Owner:
    "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300",
  "Integration Engineer":
    "border-sky-200 bg-[#E8F5FE] text-[#0A6AC0] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300",
  "Read-Only":
    "border-slate-200 bg-slate-100 text-slate-600 dark:border-border dark:bg-muted dark:text-muted-foreground",
};

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";

const inputCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

const selectTriggerCls =
  "h-9 w-full rounded-lg border border-[#CFEAFB] bg-background px-3 text-sm text-foreground focus:border-[#0A84D6] focus:ring-2 focus:ring-[#1EA7E8]/20 dark:border-border";

export default function TeamPage() {
  const [isLoading, setIsLoading] = React.useState(true);
  const [members, setMembers] = React.useState<TeamMember[]>(initialMembers);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [page, setPage] = React.useState(1);

  // Invite Member modal state
  const [isInviteOpen, setIsInviteOpen] = React.useState(false);
  const [inviteName, setInviteName] = React.useState("");
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState<TeamRole>(
    "Integration Engineer"
  );
  const [inviteScope, setInviteScope] = React.useState("All Clients");
  const [formError, setFormError] = React.useState<string | null>(null);

  // Manage Member modal state
  const [activeMemberId, setActiveMemberId] = React.useState<string | null>(
    null
  );

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const filteredMembers = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.clientScope.toLowerCase().includes(q)
    );
  }, [members, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedMembers = React.useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredMembers.slice(start, start + PAGE_SIZE);
  }, [filteredMembers, safePage]);

  const selectedMember =
    members.find((m) => m.id === activeMemberId) ?? null;

  const resetInviteForm = () => {
    setInviteName("");
    setInviteEmail("");
    setInviteRole("Integration Engineer");
    setInviteScope("All Clients");
    setFormError(null);
  };

  const handleInviteMember = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = inviteName.trim();
    const cleanEmail = inviteEmail.trim().toLowerCase();
    const cleanScope = inviteScope.trim();

    if (!cleanName || !cleanEmail.includes("@")) {
      setFormError("Please enter a valid developer name and email address.");
      return;
    }
    if (members.some((m) => m.email.toLowerCase() === cleanEmail)) {
      setFormError("A team member with this email already exists.");
      return;
    }

    const newMember: TeamMember = {
      id: `mem-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      role: inviteRole,
      clientScope: cleanScope || "All Clients",
      twoFactor: false,
      status: "invited",
      lastActive: "Invite sent just now",
    };

    setMembers((prev) => [newMember, ...prev]);
    setPage(1);
    setIsInviteOpen(false);
    resetInviteForm();
  };

  const handleRoleUpdate = (id: string, nextRole: TeamRole) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, role: nextRole } : m))
    );
  };

  const handleRemoveMember = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setActiveMemberId(null);
  };

  if (isLoading) {
    return <PortalLoading withShell={false} />;
  }

  return (
    <div className="space-y-8">
      {/* Header + Invite Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground">
            Team &amp; Access Control
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage integration engineers, RBAC roles, client scopes, and 2FA
            enforcement.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetInviteForm();
            setIsInviteOpen(true);
          }}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-lg bg-[#0A84D6] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4F9C] sm:self-auto"
        >
          <Plus className="size-4" />
          Invite Member
        </button>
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

      {/* Team Members Table */}
      <section className={card}>
        <header className="flex flex-col gap-3 border-b border-[#E8F5FE] px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-border">
          <div>
            <h2 className="text-base font-semibold">Workspace Members</h2>
            <p className="text-xs text-muted-foreground">
              Showing up to {PAGE_SIZE} members per page · click any row to
              update role or revoke access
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
              placeholder="Search name, email, role, client..."
              aria-label="Search team members"
              className="h-8 w-full rounded-lg border border-[#CFEAFB] bg-[#F2F9FE]/70 pr-3 pl-8 text-xs text-foreground outline-none transition-colors focus:border-[#0A84D6] focus:bg-background dark:border-border dark:bg-muted/40"
            />
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-[#E8F5FE] text-left text-[11px] uppercase tracking-wider text-muted-foreground dark:border-border">
                <th className="py-3 pl-5 pr-3 font-medium">Member</th>
                <th className="px-3 py-3 font-medium">Role</th>
                <th className="px-3 py-3 font-medium">Client Scope</th>
                <th className="px-3 py-3 font-medium">2FA</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="py-3 pl-3 pr-5 text-right font-medium">
                  Last Active
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8F5FE] dark:divide-border">
              {paginatedMembers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-xs text-muted-foreground"
                  >
                    No team members match &ldquo;{searchQuery}&rdquo;.
                  </td>
                </tr>
              ) : (
                paginatedMembers.map((member) => {
                  const initials = member.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <tr
                      key={member.id}
                      onClick={() => setActiveMemberId(member.id)}
                      className="cursor-pointer transition-colors hover:bg-[#F2F9FE] dark:hover:bg-muted/40"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0B4F9C] to-[#1EA7E8] font-mono text-xs font-semibold text-white">
                            {initials}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {member.name}
                            </p>
                            <p className="font-mono text-xs text-muted-foreground">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${roleBadgeStyle[member.role]}`}
                        >
                          {member.role}
                        </span>
                      </td>

                      <td className="px-3 py-3.5 text-xs text-foreground/90">
                        {member.clientScope}
                      </td>

                      <td className="px-3 py-3.5 font-mono text-xs">
                        {member.twoFactor ? (
                          <span className="text-emerald-600 dark:text-emerald-400">
                            Enabled
                          </span>
                        ) : (
                          <span className="text-amber-600 dark:text-amber-400">
                            Pending
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            member.status === "active"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                              : "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
                          }`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${
                              member.status === "active"
                                ? "bg-emerald-500"
                                : "bg-amber-500"
                            }`}
                          />
                          {member.status === "active" ? "Active" : "Invited"}
                        </span>
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right font-mono text-xs text-muted-foreground tabular-nums">
                        {member.lastActive}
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
              {filteredMembers.length === 0
                ? 0
                : (safePage - 1) * PAGE_SIZE + 1}
            </strong>
            –
            <strong className="text-foreground">
              {Math.min(safePage * PAGE_SIZE, filteredMembers.length)}
            </strong>{" "}
            of{" "}
            <strong className="text-foreground">
              {filteredMembers.length}
            </strong>{" "}
            members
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

      {/* Manage Member Modal */}
      <Modal
        open={Boolean(selectedMember)}
        onClose={() => setActiveMemberId(null)}
        title={selectedMember?.name ?? "Member Access"}
        description={selectedMember?.email}
        footer={
          selectedMember && (
            <>
              {selectedMember.role !== "Owner" && (
                <button
                  type="button"
                  onClick={() => handleRemoveMember(selectedMember.id)}
                  className="mr-auto h-9 rounded-lg border border-red-200 bg-red-50/80 px-3.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
                >
                  Remove Access
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveMemberId(null)}
                className="h-9 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
              >
                Done
              </button>
            </>
          )
        }
      >
        {selectedMember && (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Workspace Role
              </label>
              <Select
                value={selectedMember.role}
                onValueChange={(val) => {
                  if (val !== null) {
                    handleRoleUpdate(selectedMember.id, val as TeamRole);
                  }
                }}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Owner">Owner</SelectItem>
                  <SelectItem value="Integration Engineer">
                    Integration Engineer
                  </SelectItem>
                  <SelectItem value="Read-Only">Read-Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[#E8F5FE] bg-[#F2F9FE]/60 p-3.5 text-xs dark:border-border dark:bg-muted/30">
              <div>
                <dt className="text-muted-foreground">Client Scope</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {selectedMember.clientScope}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last Activity</dt>
                <dd className="mt-0.5 font-mono text-foreground">
                  {selectedMember.lastActive}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Invite Member Modal */}
      <Modal
        open={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        title="Invite Team Member"
        description="Send a workspace invitation with role-based access to client integrations."
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsInviteOpen(false)}
              className="h-9 rounded-lg border border-[#CFEAFB] bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted dark:border-border"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="invite-member-form"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A84D6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B4F9C]"
            >
              <Mail className="size-3.5" />
              Send Invite
            </button>
          </>
        }
      >
        <form
          id="invite-member-form"
          onSubmit={handleInviteMember}
          className="space-y-4"
        >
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
              <label className="mb-1 block text-xs font-medium">Full Name</label>
              <input
                type="text"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="e.g. Ayesha Khan"
                className={inputCls}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Work Email
              </label>
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="ayesha@portal.dev"
                className={inputCls}
                required
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Role</label>
              <Select
                value={inviteRole}
                onValueChange={(val) => {
                  if (val !== null) setInviteRole(val as TeamRole);
                }}
              >
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Owner">Owner</SelectItem>
                  <SelectItem value="Integration Engineer">
                    Integration Engineer
                  </SelectItem>
                  <SelectItem value="Read-Only">Read-Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Assigned Client Scope
              </label>
              <input
                type="text"
                value={inviteScope}
                onChange={(e) => setInviteScope(e.target.value)}
                placeholder="All Clients"
                className={inputCls}
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}