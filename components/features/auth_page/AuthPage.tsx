"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [year, setYear] = React.useState<number | null>(null);
  const router = useRouter();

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
      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
        rememberMe: remember,
      });

      if (signInError) {
        setError(signInError.message || "Invalid email or password. Please try again.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-svh grid-cols-1 lg:grid-cols-12">
      {/* ───────────── Left: Hero Panel (lg: 6 cols, xl: 7 cols, 2xl: 7 cols) ───────────── */}
      <section className="relative hidden overflow-hidden border-r border-[#CFEAFB]/80 bg-gradient-to-br from-[#0B4F9C] via-[#0A74C6] to-[#1EA7E8] text-white lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-8 xl:col-span-7 xl:p-12 2xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.14)_1px,transparent_0)] [background-size:24px_24px]"
        />
        <div className="pointer-events-none absolute -top-28 -left-28 size-96 rounded-full bg-white/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-[#0B4F9C]/60 blur-3xl" />

        {/* Top Brand Bar */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl border border-white/25 bg-white/15 backdrop-blur-xs xl:size-10">
            <ShieldCheck className="size-5 text-white" />
          </div>
          <div>
            <span className="block text-sm font-semibold tracking-tight xl:text-base">
              Integration Portal
            </span>
            <span className="block text-[11px] text-sky-100/80 xl:text-xs">
              API &amp; Webhook Control Plane
            </span>
          </div>
        </div>

        {/* Center Illustration */}
        <div className="relative z-10 my-auto flex flex-col items-center py-6">
          <div className="w-full max-w-sm lg:max-w-md xl:max-w-xl 2xl:max-w-2xl">
            <div className="overflow-hidden rounded-2xl border border-white/30 bg-white/95 p-3.5 shadow-2xl shadow-[#0B4F9C]/40 backdrop-blur-md xl:rounded-3xl xl:p-5 2xl:p-6">
              <Image
                src="/HERO.png"
                alt="Secure cloud-based integration and governance platform illustration"
                width={1536}
                height={1024}
                priority
                className="h-auto max-h-[30svh] w-full select-none rounded-xl object-contain lg:max-h-[34svh] xl:max-h-[42svh] 2xl:max-h-[48svh]"
              />
            </div>
          </div>
        </div>

        {/* Bottom Caption */}
        <div className="relative z-10 border-t border-white/20 pt-4 text-xs text-sky-100/90 xl:text-sm">
          <span>
            Centralized API orchestration, cron schedules, and access control.
          </span>
        </div>
      </section>

      {/* ───────────── Right: Login Form (lg: 6 cols, xl: 5 cols, 2xl: 5 cols) ───────────── */}
      <section className="flex flex-col bg-gradient-to-b from-[#F2F9FE]/70 via-background to-background lg:col-span-6 lg:bg-none lg:bg-background xl:col-span-5">
        {/* Mobile & Tablet Brand Banner (< lg) */}
        <div className="border-b border-[#CFEAFB] bg-gradient-to-r from-[#0B4F9C] via-[#0A84D6] to-[#1EA7E8] px-5 py-4 text-white sm:px-8 lg:hidden">
          <div className="mx-auto flex max-w-md items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg border border-white/25 bg-white/15">
              <ShieldCheck className="size-4" />
            </div>
            <div>
              <span className="block text-sm font-semibold tracking-tight">
                Integration Portal
              </span>
              <span className="block text-[11px] text-sky-100">
                API &amp; Webhook Control Plane
              </span>
            </div>
          </div>
        </div>

        {/* Centered Form Container */}
        <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8 md:py-12 lg:px-10 xl:px-14 2xl:px-20">
          <div className="w-full max-w-md rounded-2xl border border-[#CFEAFB] bg-card p-6 shadow-sm shadow-[#0A84D6]/5 sm:p-8 lg:max-w-sm lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none xl:max-w-md 2xl:max-w-lg dark:border-border">
            <div className="space-y-1.5 xl:space-y-2">
              <span className="inline-block rounded-md bg-[#E8F5FE] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0A6AC0] xl:text-[11px] dark:bg-sky-500/15 dark:text-sky-300">
                Developer Access
              </span>
              <h1 className="text-xl font-semibold tracking-tight text-[#0B4F9C] sm:text-2xl xl:text-3xl dark:text-foreground">
                Sign in to portal
              </h1>
              <p className="text-xs text-muted-foreground sm:text-sm xl:text-[15px]">
                Enter your work credentials to manage integrations, webhooks,
                and keys.
              </p>
            </div>

            <form
              onSubmit={onSubmit}
              className="mt-6 space-y-4 xl:mt-7 xl:space-y-5"
              noValidate
            >
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
                >
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-medium xl:text-[13px]">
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
                    className="h-10 border-[#CFEAFB] pl-9 focus-visible:border-[#0A84D6] xl:h-11 2xl:h-12 dark:border-border"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="password"
                    className="text-xs font-medium xl:text-[13px]"
                  >
                    Password
                  </Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-[#0A84D6] hover:text-[#0B4F9C] hover:underline"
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
                    className="h-10 border-[#CFEAFB] px-9 focus-visible:border-[#0A84D6] xl:h-11 2xl:h-12 dark:border-border"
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
                className="h-10 w-full rounded-xl bg-gradient-to-r from-[#0B4F9C] to-[#0A84D6] text-sm font-semibold text-white shadow-sm transition-all hover:from-[#093E7C] hover:to-[#0973BA] xl:h-11 2xl:h-12"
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
        <footer className="flex flex-col items-center justify-between gap-2 border-t border-[#E8F5FE] px-6 py-4 text-xs text-muted-foreground sm:flex-row sm:px-12 dark:border-border/50">
          <span>© {year ?? ""} Integration Portal. All rights reserved.</span>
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