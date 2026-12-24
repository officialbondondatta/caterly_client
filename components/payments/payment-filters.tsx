import Form from "next/form"
import Link from "next/link"
import { Search } from "lucide-react"
import { TRANSACTION_STATUSES, type TransactionStatus } from "@/app/lib/types"
import { cn } from "@/lib/utils"

export function paymentsHref(
  base: string,
  q: { status?: string; search?: string; page?: number }
) {
  const params = new URLSearchParams()
  if (q.status) params.set("status", q.status)
  if (q.search) params.set("search", q.search)
  if (q.page && q.page > 1) params.set("page", String(q.page))
  const qs = params.toString()
  return qs ? `${base}?${qs}` : base
}

export function parsePaymentQuery(
  params: Record<string, string | string[] | undefined>
) {
  const first = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v
  const raw = first(params.status) ?? ""
  const status = (TRANSACTION_STATUSES as readonly string[]).includes(raw)
    ? (raw as TransactionStatus)
    : undefined
  return {
    status,
    search: first(params.search)?.trim().slice(0, 80) ?? "",
    page: Math.max(1, Math.floor(Number(first(params.page))) || 1),
  }
}

// Status chips plus a search box; both keep the other filter and reset to page 1.
export function PaymentFilters({
  base,
  status,
  search,
  placeholder,
  counts,
}: {
  base: string
  status?: TransactionStatus
  search: string
  placeholder: string
  counts?: Partial<Record<TransactionStatus, number>>
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <nav aria-label="Filter by status">
        <ul className="flex flex-wrap gap-2">
          {[undefined, ...TRANSACTION_STATUSES].map((s) => (
            <li key={s ?? "all"}>
              <Link
                href={paymentsHref(base, { status: s, search })}
                scroll={false}
                aria-current={s === status ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                  s === status
                    ? "border-espresso bg-espresso text-cream dark:border-cream dark:bg-cream dark:text-espresso"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {s ?? "All"}
                {s && counts?.[s] !== undefined && (
                  <span className="tabular-nums opacity-70">{counts[s]}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Form
        action={base}
        className="flex w-full items-center gap-2 lg:w-80"
        scroll={false}
      >
        {status && <input type="hidden" name="status" value={status} />}
        <label htmlFor="payment-search" className="sr-only">
          {placeholder}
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
            placeholder={placeholder}
            className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
      </Form>
    </div>
  )
}
