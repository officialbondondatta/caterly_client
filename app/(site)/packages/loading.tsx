import { PackageGridSkeleton } from "@/components/packages/package-grid-skeleton"

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 pt-12 pb-20 sm:px-8 lg:pt-16">
      <div className="animate-pulse">
        <div className="h-4 w-36 rounded-full bg-muted" />
        <div className="mt-4 h-11 w-full max-w-lg rounded-full bg-muted" />
        <div className="mt-10 h-14 w-full rounded-full bg-muted" />
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_1fr]">
        <div className="hidden h-96 animate-pulse rounded-3xl bg-muted lg:block" />
        <PackageGridSkeleton />
      </div>
    </div>
  )
}
