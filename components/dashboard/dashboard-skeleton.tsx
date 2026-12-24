// Matches the shape of a dashboard page: heading, stat cards and a panel.
export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading dashboard" className="animate-pulse">
      <div className="h-9 w-64 rounded-full bg-muted" />
      <div className="mt-3 h-4 w-80 max-w-full rounded-full bg-muted" />
      <div className="mt-10 grid gap-3 *:min-w-0 min-[360px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-28 rounded-3xl bg-muted" />
        ))}
      </div>
      <div className="mt-6 h-72 rounded-3xl bg-muted" />
    </div>
  )
}
