import type { Metadata } from "next"
import { Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { CalendarDays, MapPin, Users } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import {
  bookingTab,
  bookingsHref,
  type BookingTab,
} from "@/app/lib/booking-filters"
import { bdt, clock, count, eventDay } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { BookingList, CustomerStats } from "@/app/lib/types"
import { CancelBookingButton } from "@/components/bookings/cancel-booking-button"
import { StatusBadge, bookingLabel } from "@/components/bookings/status-badge"
import { StatusTabs } from "@/components/bookings/status-tabs"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/packages/pagination"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "My bookings" }

const BASE = "/dashboard/customer/bookings"
const PAGE_SIZE = 8

export default async function CustomerBookingsPage({
  searchParams,
}: PageProps<"/dashboard/customer/bookings">) {
  await requireRole("Customer")
  const params = await searchParams
  const tab = bookingTab(params.status)
  const page = Math.max(1, Number(params.page) || 1)

  // Tab counts come from the same aggregation as the overview.
  const stats = await serverApi<CustomerStats>("/api/stats/customer", {
    auth: true,
  })
  const counts = stats && {
    "": stats.totals.bookings,
    pending: stats.byStatus.Pending,
    confirmed: stats.byStatus.Confirmed,
    preparation: stats.byStatus.Preparation,
    "in-progress": stats.byStatus["In Progress"],
    awaiting: stats.awaitingPayment.count,
    completed: stats.byStatus.Completed,
    rejected: stats.byStatus.Rejected,
    cancelled: stats.byStatus.Cancelled,
  }

  return (
    <>
      <PageHeader
        title="My bookings"
        description="Every request you've sent, from pending to paid."
        actions={
          <Link
            href="/packages"
            className={buttonVariants({ variant: "outline" })}
          >
            Book another package
          </Link>
        }
      />
      <div className="mt-8">
        <StatusTabs base={BASE} active={tab} counts={counts ?? undefined} />
      </div>
      <Suspense key={`${tab.slug}-${page}`} fallback={<ListSkeleton />}>
        <BookingsList tab={tab} page={page} />
      </Suspense>
    </>
  )
}

async function BookingsList({ tab, page }: { tab: BookingTab; page: number }) {
  const data = await serverApi<BookingList>("/api/bookings/my", {
    auth: true,
    query: { status: tab.status, page, limit: PAGE_SIZE },
  })

  if (!data) {
    return (
      <Empty>
        Your bookings couldn&apos;t be loaded right now. Refresh the page to try
        again.
      </Empty>
    )
  }
  if (data.total === 0) {
    return (
      <Empty>
        {tab.slug
          ? `No ${tab.label.toLowerCase()} bookings.`
          : "You haven't booked anything yet."}
        <Link
          href={tab.slug ? BASE : "/packages"}
          className={buttonVariants({ variant: "outline", className: "mt-5" })}
        >
          {tab.slug ? "Show all bookings" : "Find a package"}
        </Link>
      </Empty>
    )
  }
  if (data.bookings.length === 0) {
    return (
      <Empty>
        There is no page {page}.
        <Link
          href={bookingsHref(BASE, tab.slug)}
          className={buttonVariants({ variant: "outline", className: "mt-5" })}
        >
          Go to page 1
        </Link>
      </Empty>
    )
  }

  return (
    <>
      <ul className="mt-6 space-y-4">
        {data.bookings.map((b) => {
          const href = `${BASE}/${b._id}`
          const awaiting =
            bookingLabel(b.status, b.paymentStatus) === "Awaiting payment"
          return (
            <li
              key={b._id}
              className="rounded-3xl border border-border bg-card p-4 sm:p-5"
            >
              <div className="flex gap-3 min-[360px]:gap-4">
                <Image
                  src={b.packageSnapshot.image}
                  alt=""
                  width={96}
                  height={96}
                  className="size-14 shrink-0 rounded-2xl object-cover min-[360px]:size-20 sm:size-24"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-heading text-lg leading-snug font-semibold">
                        <Link href={href} className="hover:text-terracotta">
                          {b.packageSnapshot.name}
                        </Link>
                      </h2>
                      <p className="text-sm text-olive">
                        {b.packageSnapshot.businessName} · {b.eventType}
                      </p>
                    </div>
                    <StatusBadge
                      status={b.status}
                      paymentStatus={b.paymentStatus}
                    />
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
                    <li className="inline-flex items-center gap-1.5">
                      <CalendarDays aria-hidden size={15} />
                      {eventDay(b.eventDate)}, {clock(b.eventTime)}
                    </li>
                    <li className="inline-flex items-center gap-1.5">
                      <Users aria-hidden size={15} />
                      {count(b.guestCount)} guests
                    </li>
                    <li className="inline-flex min-w-0 items-center gap-1.5">
                      <MapPin aria-hidden size={15} className="shrink-0" />
                      <span className="truncate">{b.location}</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  {count(b.guestCount)} × {bdt(b.pricePerPerson)} ={" "}
                  <span className="font-heading text-lg font-semibold text-foreground">
                    {bdt(b.totalAmount)}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {b.status === "Pending" && (
                    <CancelBookingButton
                      bookingId={b._id}
                      packageName={b.packageSnapshot.name}
                    />
                  )}
                  {awaiting && (
                    <Link
                      href={href}
                      className={buttonVariants({ size: "sm" })}
                    >
                      Pay now
                    </Link>
                  )}
                  <Link
                    href={href}
                    className={buttonVariants({
                      size: "sm",
                      variant: "secondary",
                    })}
                  >
                    View details
                  </Link>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(p) => bookingsHref(BASE, tab.slug, p)}
      />
    </>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center text-muted-foreground">
      {children}
    </div>
  )
}

function ListSkeleton() {
  return (
    <ul
      role="status"
      aria-label="Loading bookings"
      className="mt-6 animate-pulse space-y-4"
    >
      {Array.from({ length: 3 }, (_, i) => (
        <li key={i} className="h-44 rounded-3xl bg-muted" />
      ))}
    </ul>
  )
}
