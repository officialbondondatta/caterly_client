import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { CalendarDays } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt, count, when } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { ManagerEventList, ManagerStats } from "@/app/lib/types"
import { PageHeader } from "@/components/dashboard/page-header"
import { ManagerBookingCard } from "@/components/manager/booking-card"
import { EventProgress } from "@/components/manager/event-progress"
import { Pagination } from "@/components/packages/pagination"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Events" }

const BASE = "/dashboard/manager/events"
const PAGE_SIZE = 8

const VIEWS = [
  { slug: "upcoming", label: "Confirmed" },
  { slug: "ongoing", label: "In preparation or serving" },
  { slug: "completed", label: "Completed" },
  { slug: "all", label: "All" },
] as const
type View = (typeof VIEWS)[number]["slug"]

function href(view: View, page = 1) {
  const params = new URLSearchParams()
  if (view !== "upcoming") params.set("view", view)
  if (page > 1) params.set("page", String(page))
  const qs = params.toString()
  return qs ? `${BASE}?${qs}` : BASE
}

export default async function ManagerEventsPage({
  searchParams,
}: PageProps<"/dashboard/manager/events">) {
  await requireRole("Catering Manager")
  const params = await searchParams
  const first = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v
  const view: View =
    VIEWS.find((v) => v.slug === first(params.view))?.slug ?? "upcoming"
  const page = Math.max(1, Math.floor(Number(first(params.page))) || 1)

  const stats = await serverApi<ManagerStats>("/api/stats/manager", {
    auth: true,
  })
  const s = stats?.byStatus
  const counts: Record<View, number> | null = s
    ? {
        upcoming: s.Confirmed,
        ongoing: s.Preparation + s["In Progress"],
        completed: s.Completed,
        all: s.Confirmed + s.Preparation + s["In Progress"] + s.Completed,
      }
    : null

  return (
    <>
      <PageHeader
        title="Events"
        description="Confirmed bookings. Move each one forward as you prepare, serve and finish."
      />
      <nav
        aria-label="Filter events"
        className="-mx-5 mt-8 overflow-x-auto px-5 sm:mx-0 sm:px-0"
      >
        <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
          {VIEWS.map((v) => (
            <li key={v.slug}>
              <Link
                href={href(v.slug)}
                scroll={false}
                aria-current={v.slug === view ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
                  v.slug === view
                    ? "border-espresso bg-espresso text-cream dark:border-cream dark:bg-cream dark:text-espresso"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {v.label}
                {counts && (
                  <span className="tabular-nums opacity-70">
                    {counts[v.slug]}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Suspense key={href(view, page)} fallback={<ListSkeleton />}>
        <EventList view={view} page={page} />
      </Suspense>
    </>
  )
}

async function EventList({ view, page }: { view: View; page: number }) {
  const data = await serverApi<ManagerEventList>("/api/manager/events", {
    auth: true,
    query: { view, page, limit: PAGE_SIZE },
  })
  if (!data) {
    return (
      <Notice>
        Events couldn&apos;t be loaded. Refresh the page to try again.
      </Notice>
    )
  }
  if (data.total === 0) {
    return (
      <Notice>
        {view === "upcoming" ? (
          <>
            No confirmed events waiting to start.{" "}
            <Link
              href="/dashboard/manager/bookings?status=pending"
              className="font-semibold text-terracotta hover:underline"
            >
              Check new requests
            </Link>
          </>
        ) : view === "ongoing" ? (
          "Nothing is being prepared or served right now."
        ) : view === "completed" ? (
          "No completed events yet."
        ) : (
          "No events yet. Accepted bookings show here."
        )}
      </Notice>
    )
  }
  if (data.events.length === 0) {
    return (
      <Notice>
        There is no page {page}.{" "}
        <Link
          href={href(view)}
          className="font-semibold text-terracotta hover:underline"
        >
          Go to page 1
        </Link>
      </Notice>
    )
  }

  // Event dates are stored at UTC midnight; the API allows "Completed" from that day on.
  const endOfToday = new Date()
  endOfToday.setUTCHours(23, 59, 59, 999)

  return (
    <>
      <p className="mt-6 text-sm text-muted-foreground">
        {count(data.total)} {data.total === 1 ? "event" : "events"}
      </p>
      <ul className="mt-3 space-y-4">
        {data.events.map((e) => {
          const last = e.statusHistory.at(-1)
          return (
            <li key={e._id}>
              <ManagerBookingCard booking={e}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground">
                    {last && (
                      <>
                        {last.status === "Confirmed" ||
                        last.status === "Completed"
                          ? last.status
                          : `${last.status} since`}{" "}
                        {when(last.at)}
                        {last.note && <> · &ldquo;{last.note}&rdquo;</>}
                      </>
                    )}
                  </p>
                  {e.nextStatus ? (
                    <EventProgress
                      id={e._id}
                      next={e.nextStatus}
                      packageName={e.packageSnapshot.name}
                      totalAmount={e.totalAmount}
                      beforeEventDay={new Date(e.eventDate) > endOfToday}
                    />
                  ) : (
                    <p className="text-sm font-semibold">
                      {e.paymentStatus === "Paid"
                        ? `Paid ${bdt(e.totalAmount)}`
                        : `Waiting for the customer to pay ${bdt(e.totalAmount)}`}
                    </p>
                  )}
                </div>
              </ManagerBookingCard>
            </li>
          )
        })}
      </ul>
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(p) => href(view, p)}
      />
    </>
  )
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center text-muted-foreground">
      <CalendarDays aria-hidden size={32} className="mb-3 text-terracotta" />
      <p className="max-w-md">{children}</p>
    </div>
  )
}

function ListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading events"
      className="mt-9 animate-pulse space-y-4"
    >
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="h-56 rounded-3xl bg-muted" />
      ))}
    </div>
  )
}
