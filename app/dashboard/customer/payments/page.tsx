import type { Metadata } from "next"
import { Suspense } from "react"
import Form from "next/form"
import Link from "next/link"
import { CreditCard, ReceiptText, Search } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt, count } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import {
  TRANSACTION_STATUSES,
  type CustomerStats,
  type TransactionList,
  type TransactionStatus,
} from "@/app/lib/types"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatTile } from "@/components/dashboard/stat-tile"
import { Pagination } from "@/components/packages/pagination"
import { TransactionsTable } from "@/components/payments/transactions-table"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Payments" }

const BASE = "/dashboard/customer/payments"

function href(q: { status?: string; search?: string; page?: number }) {
  const params = new URLSearchParams()
  if (q.status) params.set("status", q.status)
  if (q.search) params.set("search", q.search)
  if (q.page && q.page > 1) params.set("page", String(q.page))
  const qs = params.toString()
  return qs ? `${BASE}?${qs}` : BASE
}

export default async function CustomerPaymentsPage({
  searchParams,
}: PageProps<"/dashboard/customer/payments">) {
  await requireRole("Customer")
  const params = await searchParams
  const statusParam = typeof params.status === "string" ? params.status : ""
  const status = (TRANSACTION_STATUSES as readonly string[]).includes(
    statusParam
  )
    ? (statusParam as TransactionStatus)
    : undefined
  const search =
    typeof params.search === "string" ? params.search.trim().slice(0, 80) : ""
  const page = Math.max(1, Number(params.page) || 1)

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
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter by status">
          <ul className="flex flex-wrap gap-2">
            {[undefined, ...TRANSACTION_STATUSES].map((s) => (
              <li key={s ?? "all"}>
                <Link
                  href={href({ status: s, search })}
                  scroll={false}
                  aria-current={s === status ? "page" : undefined}
                  className={cn(
                    "inline-flex rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                    s === status
                      ? "border-espresso bg-espresso text-cream dark:border-cream dark:bg-cream dark:text-espresso"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  )}
                >
                  {s ?? "All"}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Form
          action={BASE}
          className="flex w-full items-center gap-2 lg:w-80"
          scroll={false}
        >
          {status && <input type="hidden" name="status" value={status} />}
          <label htmlFor="payment-search" className="sr-only">
            Search by transaction ID or package
          </label>
          <div className="flex flex-1 items-center gap-2 rounded-full border border-border bg-card px-4 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20">
            <Search
              aria-hidden
              size={16}
              className="shrink-0 text-muted-foreground"
            />
            <input
              id="payment-search"
              name="search"
              type="search"
              defaultValue={search}
              maxLength={80}
              placeholder="Transaction ID or package"
              className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
        </Form>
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
        hrefFor={(p) => href({ status, search, page: p })}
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
