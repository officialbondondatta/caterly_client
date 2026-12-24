import type { Metadata } from "next"
import { Suspense } from "react"
import Form from "next/form"
import Link from "next/link"
import { Inbox, Search } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import {
  BOOKING_TABS,
  bookingTab,
  type BookingTab,
} from "@/app/lib/booking-filters"
import { count, when } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { ManagerBookingList } from "@/app/lib/types"
import { StatusTabs } from "@/components/bookings/status-tabs"
import { PageHeader } from "@/components/dashboard/page-header"
import { ManagerBookingCard } from "@/components/manager/booking-card"
import { RequestActions } from "@/components/manager/request-actions"
import { Pagination } from "@/components/packages/pagination"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Booking requests" }

const BASE = "/dashboard/manager/bookings"
const PAGE_SIZE = 8

type Sort = "newest" | "event_date"
type Query = { tab: BookingTab; search: string; sort: Sort; page: number }

function href({ tab, search, sort, page }: Partial<Query>) {
  const params = new URLSearchParams()
  if (tab?.slug) params.set("status", tab.slug)
  if (search) params.set("search", search)
  if (sort && sort !== "newest") params.set("sort", sort)
  if (page && page > 1) params.set("page", String(page))
  const qs = params.toString()
  return qs ? `${BASE}?${qs}` : BASE
}

export default async function ManagerBookingsPage({
  searchParams,
}: PageProps<"/dashboard/manager/bookings">) {
  await requireRole("Catering Manager")
  const params = await searchParams
  const first = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v
  const query: Query = {
    tab: bookingTab(params.status),
    search: first(params.search)?.trim().slice(0, 80) ?? "",
    sort: first(params.sort) === "event_date" ? "event_date" : "newest",
    page: Math.max(1, Math.floor(Number(first(params.page))) || 1),
  }

  const data = await serverApi<{ counts: Record<string, number> }>(
    "/api/manager/bookings/counts",
    { auth: true }
  )
  const counts =
    data &&
    Object.fromEntries(
      BOOKING_TABS.map((t) => [t.slug, data.counts[t.status ?? "all"] ?? 0])
    )

  return (
    <>
      <PageHeader
        title="Booking requests"
        description="Accept or decline new requests. Accepted bookings move to your events."
      />
      <div className="mt-8">
        <StatusTabs
          base={BASE}
          active={query.tab}
          counts={counts ?? undefined}
        />
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Form action={BASE} scroll={false} className="relative sm:w-80">
          {query.tab.slug && (
            <input type="hidden" name="status" value={query.tab.slug} />
          )}
          {query.sort !== "newest" && (
            <input type="hidden" name="sort" value={query.sort} />
          )}
          <Search
            aria-hidden
            size={18}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            name="search"
            defaultValue={query.search}
            aria-label="Search requests"
            placeholder="Customer, package or address"
            className="h-11 w-full rounded-full border border-input bg-card pr-4 pl-11 text-sm placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none"
          />
        </Form>
        <div
          className="flex items-center gap-1 text-sm"
          role="group"
          aria-label="Sort"
        >
          <span className="mr-1 text-muted-foreground">Sort by</span>
          {(
            [
              ["newest", "Newest request"],
              ["event_date", "Soonest event"],
            ] as const
          ).map(([value, label]) => (
            <Link
              key={value}
              href={href({ ...query, sort: value, page: 1 })}
              scroll={false}
              aria-current={query.sort === value ? "true" : undefined}
              className={cn(
                "rounded-full px-3 py-1.5 font-semibold transition-colors",
                query.sort === value
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
      <Suspense key={href(query)} fallback={<ListSkeleton />}>
        <RequestList query={query} />
      </Suspense>
    </>
  )
}

async function RequestList({ query }: { query: Query }) {
  const data = await serverApi<ManagerBookingList>("/api/manager/bookings", {
    auth: true,
    query: {
      status: query.tab.status,
      search: query.search || undefined,
      sort: query.sort,
      page: query.page,
      limit: PAGE_SIZE,
    },
  })

  if (!data) {
    return (
      <Notice>
        Requests couldn&apos;t be loaded. Refresh the page to try again.
      </Notice>
    )
  }
  if (data.total === 0) {
    return (
      <Notice>
        {query.search ? (
          <>
            Nothing matches &ldquo;{query.search}&rdquo;.{" "}
            <Link
              href={href({ ...query, search: "", page: 1 })}
              className="font-semibold text-terracotta hover:underline"
            >
              Clear search
            </Link>
          </>
        ) : query.tab.slug === "pending" ? (
          "No requests waiting for an answer."
        ) : query.tab.slug ? (
          `No ${query.tab.label.toLowerCase()} bookings.`
        ) : (
          "No booking requests yet. They show here as soon as a customer books one of your packages."
        )}
      </Notice>
    )
  }
  if (data.bookings.length === 0) {
    return (
      <Notice>
        There is no page {query.page}.{" "}
        <Link
          href={href({ ...query, page: 1 })}
          className="font-semibold text-terracotta hover:underline"
        >
          Go to page 1
        </Link>
      </Notice>
    )
  }

  return (
    <>
      <p className="mt-6 text-sm text-muted-foreground">
        {count(data.total)} {data.total === 1 ? "booking" : "bookings"}
      </p>
      <ul className="mt-3 space-y-4">
        {data.bookings.map((b) => (
          <li key={b._id}>
            <ManagerBookingCard booking={b} meta={`sent ${when(b.createdAt)}`}>
              {b.status === "Pending" ? (
                <RequestActions
                  id={b._id}
                  customerName={b.customerName}
                  packageName={b.packageSnapshot.name}
                  totalAmount={b.totalAmount}
                />
              ) : ["Confirmed", "Preparation", "In Progress"].includes(
                  b.status
                ) ? (
                <Link
                  href="/dashboard/manager/events"
                  className="text-sm font-semibold text-terracotta hover:underline"
                >
                  Manage in events
                </Link>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No action needed.
                </p>
              )}
            </ManagerBookingCard>
          </li>
        ))}
      </ul>
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(page) => href({ ...query, page })}
      />
    </>
  )
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center text-muted-foreground">
      <Inbox aria-hidden size={32} className="mb-3 text-terracotta" />
      <p className="max-w-md">{children}</p>
    </div>
  )
}

function ListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading requests"
      className="mt-9 animate-pulse space-y-4"
    >
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="h-56 rounded-3xl bg-muted" />
      ))}
    </div>
  )
}
