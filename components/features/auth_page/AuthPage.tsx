"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [year, setYear] = React.useState<number | null>(null);

  React.useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const remember = form.get("remember") === "on";

    if (!email || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    setLoading(true);
    try {
      // TODO: replace with your auth call, e.g. signIn("credentials", {...})
      await new Promise((r) => setTimeout(r, 1200));
      console.log({ email, password, remember });
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      {/* ───────────── Left: Hero Panel ───────────── */}
      <section className="relative hidden overflow-hidden border-r border-[#CFEAFB]/80 bg-gradient-to-br from-[#F2F9FE] via-sky-50/70 to-white lg:flex lg:flex-col lg:p-10 xl:p-14 dark:border-border dark:from-background dark:via-muted/20 dark:to-background">
        {/* Ambient glow */}
        <div className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-[#1EA7E8]/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-[#0A84D6]/15 blur-3xl" />

        {/* Top Brand Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg border border-[#CFEAFB] bg-white text-[#0A84D6] shadow-xs dark:border-border dark:bg-card">
              <ShieldCheck className="size-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-foreground">
              Integration Portal
            </span>
          </div>
          <span className="rounded border border-[#CFEAFB] bg-white/80 px-2 py-0.5 font-mono text-[10px] font-medium text-[#0A84D6] dark:border-border dark:bg-muted/50">
            v2.14
          </span>
        </div>

        {/* Vertically Centered Illustration */}
        <div className="relative z-10 flex flex-1 items-center justify-center py-6">
          <div className="w-full max-w-xl">
            <Image
              src="/HERO.png"
              alt="Secure, cloud-based integration and governance platform illustration"
              width={1536}
              height={1024}
              priority
              className="h-auto w-full select-none object-contain mix-blend-multiply dark:mix-blend-normal"
            />
          </div>
        </div>

        {/* Bottom Caption */}
        <div className="relative z-10 flex items-center justify-between border-t border-[#CFEAFB]/70 pt-4 text-xs text-muted-foreground dark:border-border/60">
          <span>
            Centralized API orchestration, webhooks, and access control.
          </span>
          <span className="font-mono text-[11px] text-[#0A84D6]">TLS 1.3</span>
        </div>
      </section>

      {/* ───────────── Right: Login Form ───────────── */}
      <section className="flex flex-col bg-background">
        {/* Mobile Brand Header */}
        <div className="flex items-center justify-between border-b border-border/60 px-6 py-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#0A84D6] text-white">
              <ShieldCheck className="size-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">
              Integration Portal
            </span>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">
            v2.14
          </span>
        </div>

        {/* Centered Form Container */}
        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-12">
          <div className="w-full max-w-sm space-y-7">
            <div className="space-y-1.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Sign in to portal
              </h1>
              <p className="text-sm text-muted-foreground">
                Enter your work credentials to manage integrations and keys.
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
                >
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-medium">
                  Work email
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@company.com"
                    required
                    disabled={loading}
                    className="h-10 pl-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-medium">
                    Password
                  </Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-[#0A84D6] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                    className="h-10 px-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Checkbox id="remember" name="remember" disabled={loading} />
                <Label
                  htmlFor="remember"
                  className="cursor-pointer text-xs font-normal text-muted-foreground"
                >
                  Keep me signed in on this device
                </Label>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="h-10 w-full bg-[#0A84D6] text-sm font-medium text-white hover:bg-[#0973BA]"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Authenticating…
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 px-6 py-4 text-xs text-muted-foreground sm:px-12">
          <span>© {year ?? ""} Your Company. All rights reserved.</span>
          <nav className="flex gap-4">
            <Link href="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
            <Link href="/support" className="hover:text-foreground">
              Support
            </Link>
          </nav>
        </footer>
      </section>
    </main>
  );
}
