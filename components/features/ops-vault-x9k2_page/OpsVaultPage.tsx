
"use client";

import * as React from "react";
import { ShieldCheck, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type UserRole = "VIEWER" | "DEVELOPER" | "ADMIN";

const roleOptions: { value: UserRole; label: string }[] = [
  { value: "VIEWER", label: "Viewer" },
  { value: "DEVELOPER", label: "Developer" },
  { value: "ADMIN", label: "Administrator" },
];

const card =
  "rounded-xl border border-[#CFEAFB] bg-card shadow-sm shadow-[#0A84D6]/5 dark:border-border";

const inputCls =
  "h-9 border-[#CFEAFB] bg-background focus-visible:border-[#0A84D6] focus-visible:ring-[#1EA7E8]/20 dark:border-border";

export default function SecretUserProvisionPage() {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState<UserRole>("VIEWER");

  const [submitting, setSubmitting] = React.useState(false);

  const [statusMessage, setStatusMessage] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setStatusMessage(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      setStatusMessage({
        type: "error",
        text: "Name, email, and password are required.",
      });
      return;
    }

    if (password.length < 8) {
      setStatusMessage({
        type: "error",
        text: "Password must contain at least 8 characters.",
      });
      return;
    }

    setSubmitting(true);

    try {

      
      const res = await fetch("/api/secret-users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          password,
          role,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 404) {
        setStatusMessage({
          type: "error",
          text: "You are not authorized to create users.",
        });
        return;
      }

      if (!res.ok) {
        setStatusMessage({
          type: "error",
          text: data.error || "Failed to create user.",
        });
        return;
      }

      setStatusMessage({
        type: "success",
        text: `Successfully created ${data.user?.name ?? cleanName} (${data.user?.role ?? role}).`,
      });

      setName("");
      setEmail("");
      setPassword("");
      setRole("VIEWER");
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while creating user.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center px-4">
      <section className={`w-full p-6 ${card}`}>
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-[#E8F5FE] text-[#0A84D6] dark:bg-sky-500/15 dark:text-sky-300">
            <ShieldCheck className="size-4" />
          </div>

          <div>
            <h1 className="text-base font-semibold text-[#0B4F9C] dark:text-foreground">
              Create User
            </h1>
            <p className="text-xs text-muted-foreground">
              Create and assign user access
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateUser} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="user-name" className="text-xs">
              Full Name
            </Label>
            <Input
              id="user-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              autoComplete="name"
              className={inputCls}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="user-email" className="text-xs">
              Email
            </Label>
            <Input
              id="user-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@company.com"
              autoComplete="email"
              className={inputCls}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="user-password" className="text-xs">
              Password
            </Label>
            <Input
              id="user-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              className={inputCls}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="user-role" className="text-xs">
              Role
            </Label>

            <Select
              value={role}
              onValueChange={(val) => {
                if (val !== null) {
                  setRole(val as UserRole);
                }
              }}
            >
              <SelectTrigger
                id="user-role"
                className={`w-full ${inputCls}`}
              >
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>

              <SelectContent>
                {roleOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {statusMessage && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                statusMessage.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                  : "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="h-9 w-full bg-[#0A84D6] text-xs font-semibold text-white hover:bg-[#0B4F9C]"
          >
            <UserPlus className="size-3.5" />
            {submitting ? "Creating..." : "Create User"}
          </Button>
        </form>
      </section>
    </div>
  );
}
