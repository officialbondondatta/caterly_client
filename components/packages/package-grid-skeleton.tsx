export function PackageGridSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading packages"
      className="@container animate-pulse"
    >
      <div className="h-5 w-48 rounded-full bg-muted" />
      <ul className="mt-6 grid gap-6 @xl:grid-cols-2 @4xl:grid-cols-3">
        {Array.from({ length: cards }, (_, i) => (
          <li
            key={i}
            className="overflow-hidden rounded-3xl border border-border bg-card"
          >
            <div className="aspect-[4/3] bg-muted" />
            <div className="space-y-3 p-5">
              <div className="h-4 w-1/3 rounded-full bg-muted" />
              <div className="h-6 w-3/4 rounded-full bg-muted" />
              <div className="h-4 w-full rounded-full bg-muted" />
              <div className="h-8 w-1/2 rounded-full bg-muted" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
