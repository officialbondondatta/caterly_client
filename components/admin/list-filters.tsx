import Form from "next/form"
import Link from "next/link"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"

export type ListQuery = Record<string, string | number | undefined>

// Empty values, the first page and each key's default are left out of the URL.
export function listHref(
  base: string,
  query: ListQuery,
  defaults: ListQuery = {}
) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "" || value === defaults[key]) continue
    if (key === "page" && Number(value) <= 1) continue
    params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `${base}?${qs}` : base
}

export const firstParam = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v[0] : v

export function pickParam<T extends string>(
  value: string | string[] | undefined,
  options: readonly T[]
): T {
  const v = firstParam(value)
  return options.includes(v as T) ? (v as T) : options[0]!
}

type Option = { value: string; label: string; count?: number }

export function ListFilters({
  base,
  query,
  defaults,
  chips,
  sorts,
  searchLabel,
}: {
  base: string
  query: ListQuery & { search: string }
  defaults: ListQuery
  chips: { key: string; label: string; options: Option[] }
  sorts?: { key: string; options: Option[] }
  searchLabel: string
}) {
  const chipValue = query[chips.key]
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label={chips.label}>
          <ul className="flex flex-wrap gap-2">
            {chips.options.map((o) => (
              <li key={o.value}>
                <Link
                  href={listHref(
                    base,
                    { ...query, [chips.key]: o.value, page: 1 },
                    defaults
                  )}
                  scroll={false}
                  aria-current={o.value === chipValue ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                    o.value === chipValue
                      ? "border-espresso bg-espresso text-cream dark:border-cream dark:bg-cream dark:text-espresso"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  )}
                >
                  {o.label}
                  {o.count !== undefined && (
                    <span className="tabular-nums opacity-70">{o.count}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Form action={base} scroll={false} className="w-full lg:w-80">
          {Object.entries(query).map(([key, value]) =>
            key === "search" ||
            key === "page" ||
            value === undefined ||
            value === defaults[key] ? null : (
              <input key={key} type="hidden" name={key} value={value} />
            )
          )}
          <label className="flex items-center gap-2 rounded-full border border-border bg-card px-4 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20">
            <span className="sr-only">{searchLabel}</span>
            <Search
              aria-hidden
              size={16}
              className="shrink-0 text-muted-foreground"
            />
            <input
              name="search"
              type="search"
              defaultValue={query.search}
              maxLength={80}
              placeholder={searchLabel}
              className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </label>
        </Form>
      </div>
      {sorts && (
        <div
          className="flex flex-wrap items-center gap-1 text-sm"
          role="group"
          aria-label="Sort"
        >
          <span className="mr-1 text-muted-foreground">Sort by</span>
          {sorts.options.map((o) => (
            <Link
              key={o.value}
              href={listHref(
                base,
                { ...query, [sorts.key]: o.value, page: 1 },
                defaults
              )}
              scroll={false}
              aria-current={query[sorts.key] === o.value ? "true" : undefined}
              className={cn(
                "rounded-full px-3 py-1.5 font-semibold transition-colors",
                query[sorts.key] === o.value
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {o.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export function EmptyList({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center text-muted-foreground">
      {children}
    </div>
  )
}
