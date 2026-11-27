import Link from "next/link"
import { ArrowLeft, Compass } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-sky-50 via-blue-50 to-white px-6 text-center">
      <div className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-sky-200/40 blur-3xl" />

      <div className="relative flex max-w-md flex-col items-center gap-6">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
          <Compass className="size-7" />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold tracking-widest text-blue-600">
            404
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Page not found
          </h1>
          <p className="text-muted-foreground">
            The page you’re looking for doesn’t exist or has been moved.
          </p>
        </div>

        <Button
          nativeButton={false}
          render={<Link href="/dashboard" />}
          className="bg-blue-600 text-white hover:bg-blue-700"
        >
          <ArrowLeft className="size-4" />
          Back to dashboard
        </Button>
      </div>
    </main>
  )
}