"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from "lucide-react" // Lock is still used for the password field icon

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/**
 * Board Portal login page
 * - Save your illustration as: /public/images/login-hero.png
 * - Requires shadcn: button, input, label, checkbox  (npx shadcn@latest add button input label checkbox)
 * - Place this at app/login/page.tsx (or import <LoginPage /> wherever you like)
 */
export default function LoginPage() {
    const [showPassword, setShowPassword] = React.useState(false)
    const [loading, setLoading] = React.useState(false)
    const [error, setError] = React.useState<string | null>(null)
    const [year, setYear] = React.useState<number | null>(null);

    React.useEffect(() => {
        setYear(new Date().getFullYear());
    }, []);


    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setError(null)
        setLoading(true)

        const form = new FormData(e.currentTarget)
        const email = String(form.get("email") ?? "")
        const password = String(form.get("password") ?? "")
        const remember = form.get("remember") === "on"


        try {
            // TODO: replace with your auth call, e.g. signIn("credentials", {...})
            await new Promise((r) => setTimeout(r, 1200))
            console.log({ email, password, remember })
        } catch {
            setError("Invalid email or password. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="grid min-h-svh lg:grid-cols-2">
            {/* ───────────── Left: Hero ───────────── */}
            <section className="relative hidden overflow-hidden bg-gradient-to-br from-sky-50 via-blue-50 to-white lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
                {/* soft decorative glow */}
                <div className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-blue-200/40 blur-3xl" />
                <div className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-sky-200/40 blur-3xl" />

                {/* Brand */}
                <div className="relative flex items-center gap-2.5">
                    
                    <span className="text-lg font-semibold tracking-tight text-slate-900">
                        Integration Portal
                    </span>
                </div>

                {/* Illustration */}
                <div className="relative mx-auto my-8 w-full max-w-2xl">
                    <Image
                        src="/HERO.png"
                        alt="Secure, cloud-based governance platform illustration"
                        width={1536}
                        height={1024}
                        priority
                        className="h-auto w-full select-none mix-blend-multiply"
                    />
                </div>


            </section>

            {/* ───────────── Right: Login ───────────── */}
            <section className="flex flex-col bg-background">
                {/* Mobile brand */}
                <div className="flex items-center gap-2.5 p-6 lg:hidden">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                        <ShieldCheck className="size-4" />
                    </div>
                    <span className="font-semibold tracking-tight">Board Portal</span>
                </div>

                <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-12">
                    <div className="w-full max-w-sm space-y-8">
                        <div className="space-y-2">
                            <h1 className="text-2xl font-semibold tracking-tight">
                                Welcome back
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Sign in to access the Board of Directors portal.
                            </p>
                        </div>

                        <form onSubmit={onSubmit} className="space-y-5" noValidate>
                            {error && (
                                <div
                                    role="alert"
                                    className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                                >
                                    {error}
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="email">Email address</Label>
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
                                        className="pl-9"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password">Password</Label>
                                    <Link
                                        href="/forgot-password"
                                        className="text-sm font-medium text-blue-600 hover:underline"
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
                                        className="px-9"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((s) => !s)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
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

                            <div className="flex items-center gap-2">
                                <Checkbox id="remember" name="remember" />
                                <Label
                                    htmlFor="remember"
                                    className="text-sm font-normal text-muted-foreground"
                                >
                                    Keep me signed in on this device
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                disabled={loading}
                                className="h-10 w-full bg-blue-600 text-white hover:bg-blue-700"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="size-4 animate-spin" />
                                        Signing in…
                                    </>
                                ) : (
                                    "Sign in"
                                )}
                            </Button>
                        </form>

                    </div>
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-2 px-6 py-5 text-xs text-muted-foreground sm:px-12">
                    <span>© {year} Your Company. All rights reserved.</span>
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
    )
}