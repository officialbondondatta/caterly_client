import Link from "next/link"
import {
  BOOKING_TABS,
  bookingsHref,
  type BookingTab,
} from "@/app/lib/booking-filters"
import { cn } from "@/lib/utils"

export function StatusTabs({
  base,
  active,
  counts,
  hrefFor = (slug) => bookingsHref(base, slug),
}: {
  base: string
  active: BookingTab
  counts?: Partial<Record<string, number>>
  hrefFor?: (slug: string) => string
}) {
  return (
    <nav
      aria-label="Filter by status"
      className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0"
    >
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {BOOKING_TABS.map((tab) => {
          const n = counts?.[tab.slug]
          const current = tab.slug === active.slug
          return (
            <li key={tab.slug}>
              <Link
                href={hrefFor(tab.slug)}
                scroll={false}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
                  current
                    ? "border-espresso bg-espresso text-cream dark:border-cream dark:bg-cream dark:text-espresso"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
                {n !== undefined && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-xs tabular-nums",
                      current ? "bg-cream/20 dark:bg-espresso/15" : "bg-muted"
                    )}
                  >
                    {n}
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
