export function PortalLoading({
  cards = 4,
  withShell = true,
}: {
  cards?: number;
  withShell?: boolean;
}) {
  const mainContent = (
    <div className="space-y-8">
      {/* Banner skeleton */}
      <div className="h-44 w-full rounded-2xl border border-[#CFEAFB]/70 bg-gradient-to-r from-[#E8F5FE] via-[#F2F9FE] to-[#E8F5FE] dark:border-border dark:from-muted/40 dark:via-muted/20 dark:to-muted/40" />

      {/* Stat cards skeleton */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: cards }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-xl border border-[#CFEAFB]/70 bg-card p-5 dark:border-border"
          >
            <div className="size-10 rounded-lg bg-[#E8F5FE] dark:bg-muted" />
            <div className="h-8 w-24 rounded-md bg-[#E8F5FE] dark:bg-muted" />
            <div className="h-4 w-32 rounded bg-[#F2F9FE] dark:bg-muted/70" />
            <div className="h-3 w-20 rounded bg-[#F2F9FE] dark:bg-muted/60" />
          </div>
        ))}
      </div>

      {/* Content panels skeleton */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="h-72 rounded-xl border border-[#CFEAFB]/70 bg-card p-5 lg:col-span-3 dark:border-border">
          <div className="mb-4 h-5 w-40 rounded bg-[#E8F5FE] dark:bg-muted" />
          <div className="space-y-3">
            <div className="h-14 w-full rounded-lg bg-[#F2F9FE] dark:bg-muted/50" />
            <div className="h-14 w-full rounded-lg bg-[#F2F9FE] dark:bg-muted/50" />
            <div className="h-14 w-full rounded-lg bg-[#F2F9FE] dark:bg-muted/50" />
          </div>
        </div>
        <div className="h-72 rounded-xl border border-[#CFEAFB]/70 bg-card p-5 lg:col-span-2 dark:border-border">
          <div className="mb-4 h-5 w-36 rounded bg-[#E8F5FE] dark:bg-muted" />
          <div className="space-y-4">
            <div className="h-12 w-full rounded-lg bg-[#F2F9FE] dark:bg-muted/50" />
            <div className="h-12 w-full rounded-lg bg-[#F2F9FE] dark:bg-muted/50" />
            <div className="h-12 w-full rounded-lg bg-[#F2F9FE] dark:bg-muted/50" />
          </div>
        </div>
      </div>
    </div>
  );

  if (!withShell) {
    return (
      <div className="animate-pulse" aria-busy="true" aria-label="Loading">
        {mainContent}
      </div>
    );
  }

  return (
    <div
      className="flex min-h-svh w-full animate-pulse bg-[#F2F9FE]/40 dark:bg-background"
      aria-busy="true"
      aria-label="Loading portal"
    >
      {/* Left Sidebar Skeleton (matches Shadcn w-64 sidebar) */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#CFEAFB]/80 bg-white p-4 md:flex dark:border-border dark:bg-card">
        {/* Brand Header */}
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="size-8 rounded-lg bg-[#E8F5FE] dark:bg-muted" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-28 rounded bg-[#E8F5FE] dark:bg-muted" />
            <div className="h-2.5 w-16 rounded bg-[#F2F9FE] dark:bg-muted/60" />
          </div>
        </div>

        {/* Nav Group 1 */}
        <div className="mt-6 space-y-2">
          <div className="px-2">
            <div className="h-2.5 w-16 rounded bg-[#F2F9FE] dark:bg-muted/60" />
          </div>
          <div className="h-9 w-full rounded-lg bg-[#E8F5FE]/90 dark:bg-muted" />
          <div className="h-9 w-full rounded-lg bg-[#F2F9FE] dark:bg-muted/50" />
          <div className="h-9 w-full rounded-lg bg-[#F2F9FE] dark:bg-muted/50" />
          <div className="h-9 w-full rounded-lg bg-[#F2F9FE] dark:bg-muted/50" />
        </div>

        {/* Nav Group 2 */}
        <div className="mt-6 space-y-2">
          <div className="px-2">
            <div className="h-2.5 w-20 rounded bg-[#F2F9FE] dark:bg-muted/60" />
          </div>
          <div className="h-9 w-full rounded-lg bg-[#F2F9FE] dark:bg-muted/50" />
          <div className="h-9 w-full rounded-lg bg-[#F2F9FE] dark:bg-muted/50" />
          <div className="h-9 w-full rounded-lg bg-[#F2F9FE] dark:bg-muted/50" />
        </div>

        {/* Bottom Workspace / User Footer */}
        <div className="mt-auto border-t border-[#E8F5FE] pt-3 dark:border-border">
          <div className="flex items-center gap-2.5 rounded-lg p-2">
            <div className="size-8 shrink-0 rounded-full bg-[#E8F5FE] dark:bg-muted" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="h-3 w-24 rounded bg-[#E8F5FE] dark:bg-muted" />
              <div className="h-2.5 w-32 rounded bg-[#F2F9FE] dark:bg-muted/60" />
            </div>
          </div>
        </div>
      </aside>

      {/* Right Column: Top Header + Page Body */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky AppHeader Skeleton */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#CFEAFB]/80 bg-white/80 px-4 dark:border-border dark:bg-background">
          <div className="flex items-center gap-3">
            <div className="size-7 rounded-md bg-[#E8F5FE] dark:bg-muted" />
            <div className="h-4 w-32 rounded bg-[#E8F5FE] dark:bg-muted" />
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden h-8 w-56 rounded-md bg-[#F2F9FE] md:block dark:bg-muted/50" />
            <div className="size-8 rounded-md bg-[#E8F5FE] dark:bg-muted" />
            <div className="size-8 rounded-md bg-[#E8F5FE] dark:bg-muted" />
          </div>
        </div>

        {/* Main Content Container */}
        <div className="flex-1 p-6">{mainContent}</div>
      </div>
    </div>
  );
}
