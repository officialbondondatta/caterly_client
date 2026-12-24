import { Suspense } from "react"
import Link from "next/link"
import { X } from "lucide-react"
import { bdt } from "@/app/lib/format"
import {
  packagesHref,
  withFilter,
  type PackageQuery,
} from "@/app/lib/package-query"
import type { Category } from "@/app/lib/types"
import { PackageFilters, PackageToolbar } from "./package-filters"
import { PackageGridSkeleton } from "./package-grid-skeleton"
import { PackageResults } from "./package-results"

// Search, filters and results, shared by /packages and the customer dashboard.
export function PackageBrowser({
  query,
  categories,
  range,
}: {
  query: PackageQuery
  categories: Category[]
  range: { min: number; max: number } | null
}) {
  const category = categories.find((c) => c.slug === query.category)

  const chips = [
    query.search && {
      label: `"${query.search}"`,
      href: withFilter(query, { search: undefined }),
    },
    query.category && {
      label: category?.name.replace(/ Catering$/, "") ?? query.category,
      href: withFilter(query, { category: undefined }),
    },
    (query.minPrice !== undefined || query.maxPrice !== undefined) && {
      label:
        query.minPrice !== undefined && query.maxPrice !== undefined
          ? `${bdt(query.minPrice)} to ${bdt(query.maxPrice)}`
          : query.minPrice !== undefined
            ? `From ${bdt(query.minPrice)}`
            : `Up to ${bdt(query.maxPrice!)}`,
      href: withFilter(query, { minPrice: undefined, maxPrice: undefined }),
    },
  ].filter(Boolean) as { label: string; href: string }[]

  return (
    <div className="@container/browser">
      <div>
        <PackageToolbar key={`${query.search}-${query.sort}`} query={query} />
      </div>

      <div className="mt-8 grid gap-8 @4xl/browser:grid-cols-[17rem_1fr]">
        <aside
          aria-label="Filters"
          className="@4xl/browser:sticky @4xl/browser:top-24 @4xl/browser:self-start"
        >
          <PackageFilters query={query} categories={categories} range={range} />
        </aside>

        <section aria-label="Results">
          {chips.length > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <Link
                  key={chip.href}
                  href={chip.href}
                  scroll={false}
                  aria-label={`Remove filter ${chip.label}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/25 bg-terracotta/10 px-3 py-1.5 text-sm font-semibold text-terracotta-deep transition-colors hover:bg-terracotta/15"
                >
                  {chip.label}
                  <X aria-hidden size={14} />
                </Link>
              ))}
              {chips.length > 1 && (
                <Link
                  href={packagesHref({ sort: query.sort, base: query.base })}
                  scroll={false}
                  className="px-2 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Clear all
                </Link>
              )}
            </div>
          )}

          {/* A new key per query shows the skeleton while the next results load. */}
          <Suspense
            key={packagesHref(query)}
            fallback={<PackageGridSkeleton />}
          >
            <PackageResults query={query} />
          </Suspense>
        </section>
      </div>
    </div>
  )
}
