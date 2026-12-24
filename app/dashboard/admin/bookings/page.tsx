import type { Metadata } from "next"
import { Suspense } from "react"
import Form from "next/form"
import Image from "next/image"
import Link from "next/link"
import { CalendarDays, MapPin, Search, Users } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import {
  BOOKING_TABS,
  bookingTab,
  type BookingTab,
} from "@/app/lib/booking-filters"
import { bdt, bookingRef, clock, count, eventDay, when } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { AdminBookingList } from "@/app/lib/types"
import {
  EmptyList,
  firstParam,
  listHref,
  pickParam,
} from "@/components/admin/list-filters"
import { StatusBadge } from "@/components/bookings/status-badge"
import { StatusTabs } from "@/components/bookings/status-tabs"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/packages/pagination"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "All bookings" }

const BASE = "/dashboard/admin/bookings"
const PAGE_SIZE = 10
const SORTS = ["newest", "event_date", "amount"] as const
const SORT_LABELS: Record<(typeof SORTS)[number], string> = {
  newest: "Newest",
  event_date: "Event date",
  amount: "Highest amount",
}
const DEFAULTS = { sort: "newest" }

type Query = {
  tab: BookingTab
  search: string
  sort: (typeof SORTS)[number]
  page: number
}

const href = (q: Query) =>
  listHref(
    BASE,
    { status: q.tab.slug, search: q.search, sort: q.sort, page: q.page },
    DEFAULTS
  )

export default async function AdminBookingsPage({
  searchParams,
}: PageProps<"/dashboard/admin/bookings">) {
  await requireRole("Admin")
  const params = await searchParams
  const query: Query = {
    tab: bookingTab(params.status),
    search: firstParam(params.search)?.trim().slice(0, 80) ?? "",
    sort: pickParam(params.sort, SORTS),
    page: Math.max(1, Math.floor(Number(firstParam(params.page))) || 1),
  }

  const data = await serverApi<{ counts: Record<string, number> }>(
    "/api/admin/bookings/counts",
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
        title="Bookings"
        description="Every booking on Caterly, from new requests to paid events."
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
            maxLength={80}
            aria-label="Search bookings"
            placeholder="Customer, package, caterer or address"
            className="h-11 w-full rounded-full border border-input bg-card pr-4 pl-11 text-sm placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none"
          />
        </Form>
        <div
          className="flex flex-wrap items-center gap-1 text-sm"
          role="group"
          aria-label="Sort"
        >
          <span className="mr-1 text-muted-foreground">Sort by</span>
          {SORTS.map((s) => (
            <Link
              key={s}
              href={href({ ...query, sort: s, page: 1 })}
              scroll={false}
              aria-current={query.sort === s ? "true" : undefined}
              className={cn(
                "rounded-full px-3 py-1.5 font-semibold transition-colors",
                query.sort === s
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {SORT_LABELS[s]}
            </Link>
          ))}
        </div>
      </div>
      <Suspense key={href(query)} fallback={<ListSkeleton />}>
        <BookingList query={query} />
      </Suspense>
    </>
  )
}

async function BookingList({ query }: { query: Query }) {
  const data = await serverApi<AdminBookingList>("/api/admin/bookings", {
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
      <EmptyList>
        Bookings couldn&apos;t be loaded. Refresh the page to try again.
      </EmptyList>
    )
  }
  if (data.total === 0) {
    return (
      <EmptyList>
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
        ) : query.tab.slug ? (
          `No ${query.tab.label.toLowerCase()} bookings.`
        ) : (
          "No bookings yet."
        )}
      </EmptyList>
    )
  }
  if (data.bookings.length === 0) {
    return (
      <EmptyList>
        There is no page {query.page}.{" "}
        <Link
          href={href({ ...query, page: 1 })}
          className="font-semibold text-terracotta hover:underline"
        >
          Go to page 1
        </Link>
      </EmptyList>
    )
  }

  return (
    <>
      <p className="mt-6 text-sm text-muted-foreground">
        {count(data.total)} {data.total === 1 ? "booking" : "bookings"}
      </p>
      <ul className="mt-3 space-y-3">
        {data.bookings.map((b) => {
          const reason =
            b.status === "Rejected"
              ? b.rejectionReason
              : b.status === "Cancelled"
                ? b.cancelReason
                : undefined
          return (
            <li
              key={b._id}
              className="rounded-3xl border border-border bg-card p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                <Image
                  src={b.packageSnapshot.image}
                  alt=""
                  width={56}
                  height={56}
                  className="hidden size-14 shrink-0 rounded-2xl object-cover sm:block"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="font-semibold">{b.customerName}</p>
                    <StatusBadge
                      status={b.status}
                      paymentStatus={b.paymentStatus}
                    />
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    <Link
                      href={`/packages/${b.packageId}`}
                      className="hover:underline"
                    >
                      {b.packageSnapshot.name}
                    </Link>
                    {b.packageSnapshot.businessName && (
                      <>
                        {" by "}
                        <Link
                          href={`/dashboard/admin/managers/${b.managerId}`}
                          className="font-semibold text-foreground hover:underline"
                        >
                          {b.packageSnapshot.businessName}
                        </Link>
                      </>
                    )}{" "}
                    · {b.eventType} · {bookingRef(b._id)}
                  </p>
                </div>
                <div className="flex items-baseline gap-3 sm:block sm:shrink-0 sm:text-right">
                  <p className="font-heading text-lg font-semibold tabular-nums">
                    {bdt(b.totalAmount)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Booked {when(b.createdAt)}
                  </p>
                </div>
              </div>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CalendarDays aria-hidden size={16} />
                  {eventDay(b.eventDate)} at {clock(b.eventTime)}
                </li>
                <li className="flex items-center gap-2">
                  <Users aria-hidden size={16} />
                  {count(b.guestCount)} guests
                </li>
                <li className="flex min-w-0 items-center gap-2">
                  <MapPin aria-hidden size={16} className="shrink-0" />
                  <span className="truncate">{b.location}</span>
                </li>
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">
                {b.customerEmail} · {b.contactPhone}
              </p>
              {reason && (
                <p className="mt-3 rounded-2xl bg-muted/70 px-4 py-2.5 text-sm">
                  <span className="font-semibold">
                    {b.status === "Rejected"
                      ? "Caterer's reason: "
                      : "Customer's reason: "}
                  </span>
                  {reason}
                </p>
              )}
            </li>
          )
        })}
      </ul>
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(page) => href({ ...query, page })}
      />
    </>
  )
}

function ListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading bookings"
      className="mt-9 animate-pulse space-y-3"
    >
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="h-40 rounded-3xl bg-muted" />
      ))}
    </div>
  )
}
