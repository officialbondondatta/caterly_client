import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BookOpenCheck,
  CalendarCheck,
  CircleCheck,
  CreditCard,
  Hourglass,
  Search,
  Star,
  Users,
} from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt, clock, count, eventDay } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import { BOOKING_STATUSES, type CustomerStats } from "@/app/lib/types"
import { StatusBadge } from "@/components/bookings/status-badge"
import {
  CategoryBarChart,
  MonthlyBarChart,
} from "@/components/charts/bar-charts"
import { ChartCard } from "@/components/charts/chart-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatTile } from "@/components/dashboard/stat-tile"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "Dashboard" }

const bookingHref = (id: string) => `/dashboard/customer/bookings/${id}`

export default async function CustomerOverview() {
  const user = await requireRole("Customer")
  const stats = await serverApi<CustomerStats>("/api/stats/customer", {
    auth: true,
    query: { months: 6 },
  })

  const header = (
    <PageHeader
      title={`Hi, ${user.name.split(" ")[0]}`}
      description="Your bookings, payments and upcoming events in one place."
      actions={
        <Link
          href="/packages"
          className={buttonVariants({ variant: "outline" })}
        >
          <Search aria-hidden />
          Browse packages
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

  if (stats.totals.bookings === 0) {
    return (
      <>
        {header}
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-border bg-card px-6 py-16 text-center">
          <CalendarCheck aria-hidden size={40} className="text-terracotta" />
          <h2 className="mt-4 font-heading text-2xl font-semibold">
            No bookings yet
          </h2>
          <p className="mt-2 max-w-md text-muted-foreground">
            Find a package for your next event and send a booking request. It
            shows up here as soon as you do.
          </p>
          <Link
            href="/packages"
            className={buttonVariants({ className: "mt-6" })}
          >
            Find a package
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </>
    )
  }

  const { totals, awaitingPayment } = stats
  const statusRows = BOOKING_STATUSES.filter((s) => stats.byStatus[s] > 0).map(
    (s) => ({
      label: s,
      value: stats.byStatus[s],
    })
  )
  const spending = stats.monthlySpending.map((m) => ({ ...m, value: m.spent }))
  const spentInRange = spending.reduce((sum, m) => sum + m.value, 0)

  return (
    <>
      {header}

      {awaitingPayment.count > 0 && (
        <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-terracotta/30 bg-terracotta/8 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <CreditCard
              aria-hidden
              size={22}
              className="mt-0.5 shrink-0 text-terracotta"
            />
            <div>
              <p className="font-semibold">
                {awaitingPayment.count === 1
                  ? "1 completed event is waiting for payment"
                  : `${awaitingPayment.count} completed events are waiting for payment`}
              </p>
              <p className="text-sm text-muted-foreground">
                {bdt(awaitingPayment.amount)} in total, paid by card.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/customer/bookings?status=awaiting"
            className={buttonVariants({ className: "shrink-0" })}
          >
            Pay now
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-3 *:min-w-0 min-[360px]:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        <StatTile
          icon={BookOpenCheck}
          label="Total bookings"
          value={count(totals.bookings)}
          note="Every request you have sent"
        />
        <StatTile
          icon={Hourglass}
          label="Pending requests"
          value={count(totals.pending)}
          note="Waiting for the caterer to answer"
        />
        <StatTile
          icon={CalendarCheck}
          label="Confirmed bookings"
          value={count(totals.confirmed)}
          note="Accepted, in preparation or in progress"
        />
        <StatTile
          icon={CircleCheck}
          label="Completed events"
          value={count(totals.completed)}
          note={
            awaitingPayment.count
              ? `${awaitingPayment.count} waiting for payment`
              : "All paid"
          }
        />
        <StatTile
          icon={CreditCard}
          label="Total amount paid"
          value={bdt(totals.spent)}
          note={`Across ${totals.paidEvents} paid ${totals.paidEvents === 1 ? "event" : "events"}`}
        />
        <StatTile
          icon={Users}
          label="Guests served"
          value={count(totals.guestsServed)}
          note="At your paid events"
        />
      </div>

      <div className="mt-6 grid gap-6 *:min-w-0 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCard
            title="Spending by month"
            description={
              spentInRange > 0
                ? `${bdt(spentInRange)} paid in the last 6 months`
                : "No payments in the last 6 months"
            }
            table={{
              columns: ["Month", "Paid"],
              rows: spending.map((m) => [
                `${m.label} ${m.month.slice(0, 4)}`,
                bdt(m.value),
              ]),
            }}
          >
            <MonthlyBarChart data={spending} />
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
          <CategoryBarChart data={statusRows} />
        </ChartCard>
      </div>

      <div className="mt-6 grid gap-6 *:min-w-0 xl:grid-cols-3">
        <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-semibold">
              Recent bookings
            </h2>
            <Link
              href="/dashboard/customer/bookings"
              className="text-sm font-bold text-terracotta underline-offset-4 hover:underline"
            >
              All bookings
            </Link>
          </div>
          {stats.recent.length ? (
            <ul className="mt-4 divide-y divide-border">
              {stats.recent.map((b) => (
                <li key={b._id}>
                  <Link
                    href={bookingHref(b._id)}
                    className="-mx-2 flex items-center gap-4 rounded-2xl px-2 py-3 transition-colors hover:bg-secondary"
                  >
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
                        {count(b.guestCount)} guests
                      </p>
                      <StatusBadge
                        status={b.status}
                        paymentStatus={b.paymentStatus}
                        className="mt-1.5 sm:hidden"
                      />
                    </div>
                    <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                      <StatusBadge
                        status={b.status}
                        paymentStatus={b.paymentStatus}
                      />
                      <p className="text-sm font-semibold tabular-nums">
                        {bdt(b.totalAmount)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No bookings yet. Your next booking will show here.
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
          <h2 className="font-heading text-xl font-semibold">
            Waiting for your review
          </h2>
          {stats.toReview.length ? (
            <ul className="mt-4 space-y-3">
              {stats.toReview.map((b) => (
                <li key={b._id}>
                  <Link
                    href={`${bookingHref(b._id)}#review`}
                    className="flex items-center gap-3 rounded-2xl border border-border p-3 transition-colors hover:border-terracotta/40"
                  >
                    <Image
                      src={b.packageSnapshot.image}
                      alt=""
                      width={44}
                      height={44}
                      className="size-11 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {b.packageSnapshot.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {eventDay(b.eventDate)}
                      </p>
                    </div>
                    <Star
                      aria-hidden
                      size={18}
                      className="shrink-0 text-honey"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              Nothing to review. After you pay for an event, you can rate it
              here.
            </p>
          )}
        </section>
      </div>
    </>
  )
}
