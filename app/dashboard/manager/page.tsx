import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BellRing,
  CalendarDays,
  ChefHat,
  CircleCheck,
  Hourglass,
  Inbox,
  Package,
  Plus,
  Star,
  Wallet,
} from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt, clock, count, eventDay, when } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import {
  BOOKING_STATUSES,
  type ManagerReviews,
  type ManagerStats,
} from "@/app/lib/types"
import { StatusBadge } from "@/components/bookings/status-badge"
import {
  CategoryBarChart,
  MonthlyBarChart,
} from "@/components/charts/bar-charts"
import { ChartCard } from "@/components/charts/chart-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { StatTile } from "@/components/dashboard/stat-tile"
import { Avatar, Stars } from "@/components/reviews/review-parts"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "Caterer dashboard" }

const REQUESTS = "/dashboard/manager/bookings?status=pending"
const NEW_PACKAGE = "/dashboard/manager/packages/new"

export default async function ManagerOverview() {
  const user = await requireRole("Catering Manager")
  const [stats, reviews] = await Promise.all([
    serverApi<ManagerStats>("/api/stats/manager", {
      auth: true,
      query: { months: 6 },
    }),
    serverApi<ManagerReviews>("/api/reviews/manager", {
      auth: true,
      query: { limit: 3 },
    }),
  ])

  const header = (
    <PageHeader
      title={`Hi, ${user.name.split(" ")[0]}`}
      description="New requests, upcoming events and payments for your business."
      actions={
        <Link
          href={NEW_PACKAGE}
          className={buttonVariants({ variant: "outline" })}
        >
          <Plus aria-hidden />
          New package
        </Link>
      }
    />
  )

  if (!stats) {
    return (
      <>
        {header}
        <p className="mt-8 rounded-3xl border border-dashed border-border bg-card/50 p-10 text-center text-muted-foreground">
          Your dashboard couldn&apos;t be loaded right now. Refresh the page to
          try again.
        </p>
      </>
    )
  }

  if (stats.packages.total === 0 && stats.totals.bookings === 0) {
    return (
      <>
        {header}
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-border bg-card px-6 py-16 text-center">
          <ChefHat aria-hidden size={40} className="text-terracotta" />
          <h2 className="mt-4 font-heading text-2xl font-semibold">
            Add your first package
          </h2>
          <p className="mt-2 max-w-md text-muted-foreground">
            Set a price per guest, a minimum guest count and the menu. Customers
            can book it as soon as it is listed.
          </p>
          <Link
            href={NEW_PACKAGE}
            className={buttonVariants({ className: "mt-6" })}
          >
            Create a package
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </>
    )
  }

  const { totals, awaitingPayment, rating, packages } = stats
  const statusRows = BOOKING_STATUSES.filter((s) => stats.byStatus[s] > 0).map(
    (s) => ({ label: s, value: stats.byStatus[s] })
  )
  const earnings = stats.monthlyRevenue.map((m) => ({
    ...m,
    value: m.revenue,
  }))
  const earnedInRange = earnings.reduce((sum, m) => sum + m.value, 0)
  const offline = packages.paused + packages.hidden

  return (
    <>
      {header}

      {totals.pendingRequests > 0 && (
        <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-terracotta/30 bg-terracotta/8 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <BellRing
              aria-hidden
              size={22}
              className="mt-0.5 shrink-0 text-terracotta"
            />
            <div>
              <p className="font-semibold">
                {totals.pendingRequests === 1
                  ? "1 booking request needs your answer"
                  : `${totals.pendingRequests} booking requests need your answer`}
              </p>
              <p className="text-sm text-muted-foreground">
                Customers wait for you to confirm or decline before they plan
                anything else.
              </p>
            </div>
          </div>
          <Link
            href={REQUESTS}
            className={buttonVariants({ className: "shrink-0" })}
          >
            Review requests
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-3 *:min-w-0 min-[360px]:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        <StatTile
          icon={Package}
          label="Catering packages"
          value={count(packages.total)}
          note={
            offline
              ? `${packages.available} open for booking, ${offline} offline`
              : "All open for booking"
          }
        />
        <StatTile
          icon={Inbox}
          label="Booking requests"
          value={count(totals.bookings)}
          note={
            totals.pendingRequests
              ? `${totals.pendingRequests} waiting for your answer`
              : `You accept ${totals.acceptanceRate}% of requests`
          }
        />
        <StatTile
          icon={CalendarDays}
          label="Confirmed bookings"
          value={count(totals.confirmedBookings)}
          note={
            totals.ongoingEvents
              ? `${totals.ongoingEvents} in progress now`
              : "Accepted or in preparation"
          }
        />
        <StatTile
          icon={CircleCheck}
          label="Completed events"
          value={count(totals.completedEvents)}
          note={`${count(totals.guestsServed)} guests served at paid events`}
        />
        <StatTile
          icon={Wallet}
          label="Revenue received"
          value={bdt(totals.revenue)}
          note={`From ${totals.paidEvents} successful ${totals.paidEvents === 1 ? "transaction" : "transactions"}`}
        />
        <StatTile
          icon={Hourglass}
          label="Awaiting payment"
          value={count(awaitingPayment.count)}
          note={
            awaitingPayment.count
              ? `${bdt(awaitingPayment.amount)} still to be paid`
              : "Every completed event is paid"
          }
        />
      </div>

      <div className="mt-6 grid gap-6 *:min-w-0 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCard
            title="Earnings by month"
            description={
              earnedInRange > 0
                ? `${bdt(earnedInRange)} received in the last 6 months`
                : "No payments in the last 6 months"
            }
            table={{
              columns: ["Month", "Received", "Paid events"],
              rows: earnings.map((m) => [
                `${m.label} ${m.month.slice(0, 4)}`,
                bdt(m.value),
                String(m.events),
              ]),
            }}
          >
            <MonthlyBarChart data={earnings} />
          </ChartCard>
        </div>
        <ChartCard
          title="Bookings by status"
          description={`${count(totals.bookings)} bookings so far`}
          table={{
            columns: ["Status", "Bookings"],
            rows: statusRows.map((r) => [r.label, String(r.value)]),
          }}
        >
          {statusRows.length ? (
            <CategoryBarChart data={statusRows} />
          ) : (
            <p className="text-sm text-muted-foreground">No bookings yet.</p>
          )}
        </ChartCard>
      </div>

      <div className="mt-6 grid items-start gap-6 *:min-w-0 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Panel
            title="New requests"
            link={{ href: REQUESTS, label: "All requests" }}
          >
            {stats.recentRequests.length ? (
              <ul className="divide-y divide-border">
                {stats.recentRequests.map((b) => (
                  <li
                    key={b._id}
                    className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">
                        {b.customerName}{" "}
                        <span className="font-normal text-muted-foreground">
                          · {b.packageSnapshot.name}
                        </span>
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {b.eventType} on {eventDay(b.eventDate)} at{" "}
                        {clock(b.eventTime)} · {count(b.guestCount)} guests
                      </p>
                    </div>
                    <div className="flex items-baseline gap-3 sm:flex-col sm:items-end sm:gap-0">
                      <p className="font-semibold tabular-nums">
                        {bdt(b.totalAmount)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Sent {when(b.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No requests waiting. New ones show here as soon as a customer
                books.
              </p>
            )}
          </Panel>

          <Panel
            title="Coming up"
            link={{ href: "/dashboard/manager/events", label: "All events" }}
          >
            {stats.upcoming.length ? (
              <ul className="divide-y divide-border">
                {stats.upcoming.map((b) => (
                  <li key={b._id} className="flex items-center gap-4 py-3">
                    <Image
                      src={b.packageSnapshot.image}
                      alt=""
                      width={56}
                      height={56}
                      className="size-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">
                        {b.packageSnapshot.name}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {eventDay(b.eventDate)} at {clock(b.eventTime)} ·{" "}
                        {count(b.guestCount)} guests · {b.customerName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {b.location}
                      </p>
                    </div>
                    <StatusBadge
                      status={b.status}
                      className="hidden sm:inline-flex"
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No confirmed events coming up.
              </p>
            )}
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel
            title="Top packages"
            link={{ href: "/dashboard/manager/packages", label: "Manage" }}
          >
            {stats.topPackages.length ? (
              <ol className="space-y-3">
                {stats.topPackages.map((p, i) => (
                  <li key={p.packageId} className="flex gap-3">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-secondary text-xs font-bold tabular-nums">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/packages/${p.packageId}`}
                        className="block truncate text-sm font-semibold hover:underline"
                      >
                        {p.name}
                      </Link>
                      <p className="flex justify-between gap-3 text-xs text-muted-foreground">
                        <span className="truncate">
                          {p.bookings}{" "}
                          {p.bookings === 1 ? "booking" : "bookings"}
                        </span>
                        <span className="font-semibold whitespace-nowrap text-foreground tabular-nums">
                          {bdt(p.revenue)}
                        </span>
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-muted-foreground">
                Your packages will rank here once they get bookings.
              </p>
            )}
            <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
              {packages.available} of {packages.total}{" "}
              {packages.total === 1 ? "package is" : "packages are"} open for
              booking
              {offline > 0 &&
                `. ${[
                  packages.paused && `${packages.paused} paused`,
                  packages.hidden && `${packages.hidden} hidden by an admin`,
                ]
                  .filter(Boolean)
                  .join(", ")}`}
              .
            </p>
          </Panel>
          <Panel title="Recent reviews">
            {rating.count > 0 && (
              <p className="-mt-1 mb-5 flex items-center gap-2 text-sm text-muted-foreground">
                <Star aria-hidden size={16} className="fill-honey text-honey" />
                <span>
                  <span className="font-semibold text-foreground">
                    {rating.average.toFixed(1)}
                  </span>{" "}
                  average from {rating.count}{" "}
                  {rating.count === 1 ? "review" : "reviews"}
                </span>
              </p>
            )}
            {reviews?.reviews.length ? (
              <ul className="space-y-5">
                {reviews.reviews.map((r) => (
                  <li key={r._id}>
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={r.customerName}
                        image={r.customerImage}
                        className="size-9"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {r.customerName}
                        </p>
                        <Stars rating={r.rating} size={13} />
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 wrap-break-word">
                      {r.comment}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {r.packageName} · {eventDay(r.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No reviews yet. Customers can review an event after they pay.
              </p>
            )}
          </Panel>
        </div>
      </div>
    </>
  )
}
