import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { CreditCard, ReceiptText } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt, count } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import {
  type CustomerStats,
  type TransactionList,
  type TransactionStatus,
} from "@/app/lib/types"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatTile } from "@/components/dashboard/stat-tile"
import { Pagination } from "@/components/packages/pagination"
import {
  PaymentFilters,
  parsePaymentQuery,
  paymentsHref,
} from "@/components/payments/payment-filters"
import { TransactionsTable } from "@/components/payments/transactions-table"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "Payments" }

const BASE = "/dashboard/customer/payments"

export default async function CustomerPaymentsPage({
  searchParams,
}: PageProps<"/dashboard/customer/payments">) {
  await requireRole("Customer")
  const params = await searchParams
  const { status, search, page } = parsePaymentQuery(params)

  const stats = await serverApi<CustomerStats>("/api/stats/customer", {
    auth: true,
  })

  return (
    <>
      <PageHeader
        title="Payments"
        description="Card payments for your events, with the transaction ID for each one."
      />

      {stats && (
        <div className="mt-8 grid gap-4 *:min-w-0 sm:grid-cols-2 xl:grid-cols-3">
          <StatTile
            icon={CreditCard}
            label="Total paid"
            value={bdt(stats.totals.spent)}
          />
          <StatTile
            icon={ReceiptText}
            label="Paid events"
            value={count(stats.totals.paidEvents)}
          />
          <StatTile
            icon={CreditCard}
            label="Awaiting payment"
            value={bdt(stats.awaitingPayment.amount)}
            note={
              stats.awaitingPayment.count
                ? `${stats.awaitingPayment.count} completed ${stats.awaitingPayment.count === 1 ? "event" : "events"}`
                : "Nothing to pay"
            }
          />
        </div>
      )}

      <div className="mt-8">
        <PaymentFilters
          base={BASE}
          status={status}
          search={search}
          placeholder="Transaction ID or package"
        />
      </div>

      <div className="mt-6">
        <Suspense
          key={`${status}-${search}-${page}`}
          fallback={
            <div
              role="status"
              aria-label="Loading payments"
              className="h-64 animate-pulse rounded-3xl bg-muted"
            />
          }
        >
          <PaymentsList status={status} search={search} page={page} />
        </Suspense>
      </div>
    </>
  )
}

async function PaymentsList({
  status,
  search,
  page,
}: {
  status?: TransactionStatus
  search: string
  page: number
}) {
  const data = await serverApi<TransactionList & { totalPaid: number }>(
    "/api/payments/my",
    {
      auth: true,
      query: { status, search, page, limit: 10 },
    }
  )

  if (!data) {
    return (
      <Notice>
        Payments couldn&apos;t be loaded right now. Refresh the page to try
        again.
      </Notice>
    )
  }
  if (data.total === 0) {
    return (
      <Notice>
        {status || search
          ? "No payments match."
          : "No payments yet. When you pay for an event, it shows up here."}
        {(status || search) && (
          <Link
            href={BASE}
            className={buttonVariants({
              variant: "outline",
              className: "mt-5",
            })}
          >
            Show all payments
          </Link>
        )}
      </Notice>
    )
  }

  return (
    <>
      <TransactionsTable
        payments={data.payments}
        who="caterer"
        bookingHref={(id) => `/dashboard/customer/bookings/${id}`}
      />
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(p) => paymentsHref(BASE, { status, search, page: p })}
      />
    </>
  )
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center text-muted-foreground">
      {children}
    </div>
  )
}
