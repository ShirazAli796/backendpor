import { Skeleton } from "@/components/ui/skeleton"


export default function Loading() {
  return (
    <div className="flex flex-1 flex-col gap-6" aria-busy="true" aria-live="polite">
      {/* Page title */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>

      {/* Main content */}
      <div className="grid flex-1 gap-4 lg:grid-cols-3">
        <Skeleton className="min-h-72 rounded-xl lg:col-span-2" />
        <Skeleton className="min-h-72 rounded-xl" />
      </div>

      <span className="sr-only">Loading…</span>
    </div>
  )
}