export default function Loading() {
  return (
    <div role="status" aria-label="Loading bookings" className="animate-pulse">
      <div className="h-9 w-52 rounded-full bg-muted" />
      <div className="mt-3 h-4 w-72 max-w-full rounded-full bg-muted" />
      <div className="mt-8 flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-9 w-24 rounded-full bg-muted" />
        ))}
      </div>
      <div className="mt-6 space-y-4">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-44 rounded-3xl bg-muted" />
        ))}
      </div>
    </div>
  )
}
