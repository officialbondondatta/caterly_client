import type { Metadata } from "next"
import Link from "next/link"
import {
  BookOpenCheck,
  ChefHat,
  CircleCheck,
  Clock,
  Package,
  Users,
  Wallet,
} from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt, count, eventDay, when } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import { type AdminStats, BOOKING_STATUSES } from "@/app/lib/types"
import { StatusBadge } from "@/components/bookings/status-badge"
import {
  CategoryBarChart,
  MonthlyBarChart,
} from "@/components/charts/bar-charts"
import { ChartCard } from "@/components/charts/chart-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { StatTile } from "@/components/dashboard/stat-tile"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "Admin dashboard" }

const MONTHS = 6
const plural = (n: number, one: string, many: string) =>
  `${count(n)} ${n === 1 ? one : many}`

export default async function AdminOverview() {
  const user = await requireRole("Admin")
  const stats = await serverApi<AdminStats>("/api/stats/admin", {
    auth: true,
    query: { months: MONTHS },
  })

  const header = (
    <PageHeader
      title={`Hi, ${user.name.split(" ")[0]}`}
      description="Bookings, payments, caterers and customers across Caterly."
    />
  )

  if (!stats) {
    return (
      <>
        {header}
        <p className="mt-8 rounded-3xl border border-dashed border-border bg-card/50 p-10 text-center text-muted-foreground">
          The dashboard couldn&apos;t be loaded right now. Refresh the page to
          try again.
        </p>
      </>
    )
  }

  const { totals, packages, awaitingPayment } = stats
  const monthLabel = (m: { label: string; month: string }) =>
    `${m.label} ${m.month.slice(0, 4)}`

  const revenue = stats.monthlyRevenue.map((m) => ({
    ...m,
    value: m.revenue,
    events: m.transactions,
  }))
  const bookings = stats.monthlyBookings.map((m) => ({
    ...m,
    value: m.bookings,
  }))
  const signups = stats.monthlySignups.map((m) => ({ ...m, value: m.signups }))
  const sum = (rows: { value: number }[]) =>
    rows.reduce((total, m) => total + m.value, 0)

  const statusRows = BOOKING_STATUSES.filter((s) => stats.byStatus[s] > 0).map(
    (s) => ({ label: s, value: stats.byStatus[s] })
  )
  const categoryRows = stats.byCategory
    .filter((c) => c.name)
    .map((c) => ({
      label: c.name.replace(/ Catering$/, ""),
      value: c.bookings,
    }))
  const pendingRequests = stats.byStatus.Pending
  const newCustomers = sum(
    stats.monthlySignups.map((m) => ({ value: m.customers }))
  )

  return (
    <>
      {header}

      {awaitingPayment.count > 0 && (
        <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-terracotta/30 bg-terracotta/8 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <Clock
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
                {bdt(awaitingPayment.amount)} in total. Customers pay from their
                booking page.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/admin/bookings?status=awaiting"
            className={buttonVariants({
              variant: "outline",
              className: "shrink-0",
            })}
          >
            See bookings
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-3 *:min-w-0 min-[360px]:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        <StatTile
          icon={Users}
          label="Registered customers"
          value={count(totals.customers)}
          note={
            newCustomers
              ? `${count(newCustomers)} joined in the last ${MONTHS} months`
              : `None joined in the last ${MONTHS} months`
          }
        />
        <StatTile
          icon={ChefHat}
          label="Catering managers"
          value={count(totals.managers)}
        />
        <StatTile
          icon={Package}
          label="Catering packages"
          value={count(packages.total)}
          note={`${plural(packages.listed, "package", "packages")} open for booking`}
        />
        <StatTile
          icon={BookOpenCheck}
          label="Total bookings"
          value={count(totals.bookings)}
          note={
            pendingRequests
              ? `${plural(pendingRequests, "request", "requests")} waiting on caterers`
              : "No requests waiting on caterers"
          }
        />
        <StatTile
          icon={CircleCheck}
          label="Completed events"
          value={count(totals.completedEvents)}
          note={
            awaitingPayment.count
              ? `${count(awaitingPayment.count)} waiting for payment`
              : "All paid"
          }
        />
        <StatTile
          icon={Wallet}
          label="Revenue received"
          value={bdt(totals.revenue)}
          note={
            totals.paidTransactions
              ? `From ${plural(totals.paidTransactions, "payment", "payments")}`
              : "No payments yet"
          }
        />
      </div>

      <div className="mt-6 grid gap-6 *:min-w-0 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCard
            title="Revenue by month"
            description={
              sum(revenue) > 0
                ? `${bdt(sum(revenue))} paid in the last ${MONTHS} months`
                : `No payments in the last ${MONTHS} months`
            }
            table={{
              columns: ["Month", "Paid", "Payments"],
              rows: revenue.map((m) => [
                monthLabel(m),
                bdt(m.value),
                String(m.events),
              ]),
            }}
          >
            <MonthlyBarChart data={revenue} />
          </ChartCard>
        </div>
        <ChartCard
          title="Bookings by status"
          description={`${count(totals.bookings)} bookings in total`}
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

      <div className="mt-6 grid gap-6 *:min-w-0 lg:grid-cols-2">
        <ChartCard
          title="New bookings"
          description={`${plural(sum(bookings), "booking", "bookings")} placed in the last ${MONTHS} months`}
          table={{
            columns: ["Month", "Bookings", "Guests"],
            rows: bookings.map((m) => [
              monthLabel(m),
              String(m.value),
              count(m.guests),
            ]),
          }}
        >
          <MonthlyBarChart
            data={bookings}
            unit="count"
            noun={["booking", "bookings"]}
          />
        </ChartCard>
        <ChartCard
          title="Sign-ups"
          description={`${plural(sum(signups), "account", "accounts")} created in the last ${MONTHS} months`}
          table={{
            columns: ["Month", "Accounts", "Customers"],
            rows: signups.map((m) => [
              monthLabel(m),
              String(m.value),
              String(m.customers),
            ]),
          }}
        >
          <MonthlyBarChart
            data={signups}
            unit="count"
            noun={["account", "accounts"]}
          />
        </ChartCard>
      </div>

      <div className="mt-6 grid items-start gap-6 *:min-w-0 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Panel
            title="Caterers"
            link={{ href: "/dashboard/admin/managers", label: "Manage" }}
          >
            {stats.byManager.length ? (
              <div className="-mx-5 overflow-x-auto sm:-mx-6">
                <table className="w-full text-sm sm:min-w-xl">
                  <thead>
                    <tr className="border-b border-border text-left text-xs text-muted-foreground">
                      <th className="px-5 pb-2 font-semibold sm:px-6">
                        Business
                      </th>
                      <th className="px-3 pb-2 text-right font-semibold">
                        Bookings
                      </th>
                      <th className="hidden px-3 pb-2 text-right font-semibold sm:table-cell">
                        Pending
                      </th>
                      <th className="hidden px-3 pb-2 text-right font-semibold sm:table-cell">
                        Rating
                      </th>
                      <th className="px-5 pb-2 text-right font-semibold sm:px-6">
                        Revenue
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {stats.byManager.map((m) => (
                      <tr key={m.managerId}>
                        <td className="px-5 py-3 sm:px-6">
                          <p className="font-semibold">
                            {m.businessName || m.name}
                            {!m.isActive && (
                              <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                                Inactive
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {m.name} · {m.completed} completed
                          </p>
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">
                          {m.bookings}
                        </td>
                        <td className="hidden px-3 py-3 text-right tabular-nums sm:table-cell">
                          {m.pending}
                        </td>
                        <td className="hidden px-3 py-3 text-right whitespace-nowrap tabular-nums sm:table-cell">
                          {m.reviews ? (
                            <>
                              {m.rating.toFixed(1)}
                              <span className="text-xs text-muted-foreground">
                                {" "}
                                ({m.reviews})
                              </span>
                            </>
                          ) : (
                            <span className="text-muted-foreground">None</span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-right font-semibold whitespace-nowrap tabular-nums sm:px-6">
                          {bdt(m.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Caterers show here once they get their first booking.
              </p>
            )}
          </Panel>

          <Panel
            title="Latest bookings"
            link={{ href: "/dashboard/admin/bookings", label: "All bookings" }}
          >
            {stats.recentBookings.length ? (
              <ul className="divide-y divide-border">
                {stats.recentBookings.map((b) => (
                  <li
                    key={b._id}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">
                        {b.customerName}{" "}
                        <span className="font-normal text-muted-foreground">
                          · {b.packageSnapshot.name}
                        </span>
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {b.packageSnapshot.businessName &&
                          `${b.packageSnapshot.businessName} · `}
                        {eventDay(b.eventDate)} ·{" "}
                        {plural(b.guestCount, "guest", "guests")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                      <StatusBadge
                        status={b.status}
                        paymentStatus={b.paymentStatus}
                      />
                      <p className="text-xs text-muted-foreground">
                        {bdt(b.totalAmount)} · {when(b.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No bookings yet.</p>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel
            title="Top packages"
            link={{ href: "/dashboard/admin/packages", label: "All packages" }}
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
                          {plural(p.bookings, "booking", "bookings")} ·{" "}
                          {p.businessName}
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
                Packages rank here once they get bookings.
              </p>
            )}
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border pt-4 text-xs *:min-w-0">
              {[
                ["Listed", packages.listed],
                ["Featured", packages.featured],
                ["Hidden", packages.hidden],
                ["Removed", packages.archived],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
              <div className="col-span-2 flex justify-between gap-2">
                <dt className="text-muted-foreground">
                  Average price per guest
                </dt>
                <dd className="font-semibold tabular-nums">
                  {bdt(packages.averagePrice)}
                </dd>
              </div>
            </dl>
          </Panel>

          <ChartCard
            title="Bookings by category"
            description={`${plural(totals.categories, "category", "categories")} on Caterly`}
            table={{
              columns: ["Category", "Bookings", "Paid"],
              rows: stats.byCategory
                .filter((c) => c.name)
                .map((c) => [c.name, String(c.bookings), bdt(c.revenue)]),
            }}
          >
            {categoryRows.length ? (
              <CategoryBarChart data={categoryRows} labelWidth={116} />
            ) : (
              <p className="text-sm text-muted-foreground">No bookings yet.</p>
            )}
          </ChartCard>
        </div>
      </div>
    </>
  )
}
