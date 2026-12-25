import Form from "next/form"
import Link from "next/link"
import { ChevronDown, Search } from "lucide-react"
import type { BookingCaterer, PaymentStatus } from "@/app/lib/types"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const PAYMENT_FILTERS: { value: PaymentStatus; label: string }[] = [
  { value: "Unpaid", label: "Unpaid" },
  { value: "Pending", label: "Payment pending" },
  { value: "Paid", label: "Paid" },
  { value: "Failed", label: "Failed" },
  { value: "Refunded", label: "Refunded" },
]

export type BookingFilterValues = {
  search: string
  manager: string
  payment: string
  from: string
  to: string
}

const field =
  "h-11 w-full rounded-full border border-input bg-card px-4 text-sm text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none"
const label = "mb-1.5 block text-xs font-semibold text-muted-foreground"

// A plain GET form: the filters land in the URL and the page fetches with them on the server.
export function BookingFilters({
  action,
  values,
  keep,
  caterers,
  clearHref,
}: {
  action: string
  values: BookingFilterValues
  keep: Record<string, string>
  caterers: BookingCaterer[]
  clearHref?: string
}) {
  return (
    <Form
      action={action}
      scroll={false}
      className="grid gap-3 rounded-3xl border border-border bg-card/60 p-4 *:min-w-0 sm:grid-cols-2 sm:p-5 lg:grid-cols-4"
    >
      {Object.entries(keep).map(([name, value]) =>
        value ? (
          <input key={name} type="hidden" name={name} value={value} />
        ) : null
      )}
      <div className="sm:col-span-2 lg:col-span-4">
        <label htmlFor="booking-search" className={label}>
          Search
        </label>
        <div className="relative">
          <Search
            aria-hidden
            size={18}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="booking-search"
            type="search"
            name="search"
            defaultValue={values.search}
            maxLength={80}
            placeholder="Customer name or email, package or address"
            className={cn(field, "pl-11 placeholder:text-muted-foreground/70")}
          />
        </div>
      </div>
      <div>
        <label htmlFor="booking-caterer" className={label}>
          Caterer
        </label>
        <Select id="booking-caterer" name="manager" value={values.manager}>
          <option value="">All caterers</option>
          {caterers.map((c) => (
            <option key={c._id} value={c._id}>
              {c.businessName ?? "Unnamed business"} ({c.bookings})
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label htmlFor="booking-payment" className={label}>
          Payment status
        </label>
        <Select id="booking-payment" name="payment" value={values.payment}>
          <option value="">Any payment status</option>
          {PAYMENT_FILTERS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label htmlFor="booking-from" className={label}>
          Event from
        </label>
        <input
          id="booking-from"
          type="date"
          name="from"
          defaultValue={values.from}
          className={field}
        />
      </div>
      <div>
        <label htmlFor="booking-to" className={label}>
          Event to
        </label>
        <input
          id="booking-to"
          type="date"
          name="to"
          defaultValue={values.to}
          className={field}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
        <button type="submit" className={buttonVariants()}>
          Apply filters
        </button>
        {clearHref && (
          <Link
            href={clearHref}
            scroll={false}
            className="text-sm font-semibold text-terracotta hover:underline"
          >
            Clear filters
          </Link>
        )}
      </div>
    </Form>
  )
}

function Select({
  id,
  name,
  value,
  children,
}: {
  id: string
  name: string
  value: string
  children: React.ReactNode
}) {
  return (
    <div className="relative">
      <select
        id={id}
        name={name}
        defaultValue={value}
        className={cn(field, "cursor-pointer appearance-none pr-10")}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        size={16}
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}
