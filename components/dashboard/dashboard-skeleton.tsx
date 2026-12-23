// Matches the shape of a dashboard page: heading, stat cards and a panel.
export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading dashboard" className="mx-auto max-w-6xl animate-pulse px-5 py-14">
      <div className="h-4 w-24 rounded-full bg-muted" />
      <div className="mt-3 h-9 w-64 rounded-full bg-muted" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-28 rounded-3xl bg-muted" />
        ))}
      </div>
      <div className="mt-6 h-72 rounded-3xl bg-muted" />
    </div>
  )
}
