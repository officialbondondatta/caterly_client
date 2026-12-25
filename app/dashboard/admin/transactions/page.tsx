import type { Metadata } from "next"
import Link from "next/link"
import { Clock, ReceiptText, RotateCcw, Wallet } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt, count, eventDay, when } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { PaymentSummary, TransactionList } from "@/app/lib/types"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatTile } from "@/components/dashboard/stat-tile"
import { Pagination } from "@/components/packages/pagination"
import {
  PaymentFilters,
  parsePaymentQuery,
  paymentsHref,
} from "@/components/payments/payment-filters"
import { TransactionsTable } from "@/components/payments/transactions-table"

export const metadata: Metadata = { title: "Transactions" }

const BASE = "/dashboard/admin/transactions"

export default async function AdminTransactionsPage({
  searchParams,
}: PageProps<"/dashboard/admin/transactions">) {
  await requireRole("Admin")
  const { status, search, page } = parsePaymentQuery(await searchParams)

  // The summary covers every payment; the list follows the filters.
  const data = await serverApi<TransactionList & { summary: PaymentSummary }>(
    "/api/payments/admin",
    { auth: true, query: { status, search, page, limit: 10 } }
  )

  const header = (
    <PageHeader
      title="Transactions"
      description="Every card payment on Caterly. Customers pay the full amount once the caterer marks the event completed."
    />
  )
  if (!data) {
    return (
      <>
        {header}
        <Notice>
          Payments couldn&apos;t be loaded right now. Refresh the page to try
          again.
        </Notice>
      </>
    )
  }

  const { summary } = data
  const { awaitingPayment: awaiting, transactionCounts: counts } = summary
  const notPaid = counts.Refunded + counts.Failed

  return (
    <>
      {header}

      <div className="mt-8 grid gap-3 *:min-w-0 min-[360px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatTile
          icon={Wallet}
          label="Total revenue"
          value={bdt(summary.totalRevenue)}
        />
        <StatTile
          icon={ReceiptText}
          label="Successful payments"
          value={count(summary.successfulTransactions)}
        />
        <StatTile
          icon={Clock}
          label="Waiting for payment"
          value={bdt(awaiting.amount)}
          note={
            awaiting.count
              ? `${awaiting.count} completed ${awaiting.count === 1 ? "event" : "events"}`
              : "Every completed event is paid"
          }
        />
        <StatTile
          icon={RotateCcw}
          label="Refunded or failed"
          value={count(notPaid)}
          note={notPaid ? "See the list below" : "None so far"}
        />
      </div>

      {awaiting.count > 0 && (
        <section className="mt-6 rounded-3xl border border-terracotta/30 bg-terracotta/8 p-5 sm:p-6">
          <h2 className="font-heading text-xl font-semibold">
            Waiting for payment
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Completed events the customer hasn&apos;t paid for yet. Each
            customer sees a Pay now button on their booking.
          </p>
          <ul className="mt-4 divide-y divide-terracotta/15">
            {awaiting.bookings.map((b) => (
              <li
                key={b._id}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {b.customerName}{" "}
                    <span className="font-normal text-muted-foreground">
                      · {b.packageSnapshot.name}
                      {b.packageSnapshot.businessName &&
                        ` by ${b.packageSnapshot.businessName}`}
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Event on {eventDay(b.eventDate)} · {count(b.guestCount)}{" "}
                    guests
                    {b.completedAt && <> · completed {when(b.completedAt)}</>}
                  </p>
                </div>
                <p className="shrink-0 font-semibold tabular-nums">
                  {bdt(b.totalAmount)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <h2 className="mt-10 font-heading text-2xl font-semibold">
        Transactions
      </h2>
      <div className="mt-4">
        <PaymentFilters
          base={BASE}
          status={status}
          search={search}
          counts={counts}
          placeholder="Customer, package or transaction ID"
        />
      </div>

      <div className="mt-6">
        {data.total === 0 ? (
          <Notice>
            {status || search ? (
              <>
                No payments match.{" "}
                <Link
                  href={BASE}
                  className="font-semibold text-terracotta hover:underline"
                >
                  Show all payments
                </Link>
              </>
            ) : (
              "No payments yet."
            )}
          </Notice>
        ) : data.payments.length === 0 ? (
          <Notice>
            There is no page {page}.{" "}
            <Link
              href={paymentsHref(BASE, { status, search })}
              className="font-semibold text-terracotta hover:underline"
            >
              Go to page 1
            </Link>
          </Notice>
        ) : (
          <>
            <TransactionsTable
              payments={data.payments}
              who="both"
              detailHref={(id) => `${BASE}/${id}`}
            />
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              hrefFor={(p) => paymentsHref(BASE, { status, search, page: p })}
            />
          </>
        )}
      </div>
    </>
  )
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center text-muted-foreground">
      {children}
    </div>
  )
}
