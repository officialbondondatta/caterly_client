import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { X } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt } from "@/app/lib/format"
import {
  packagesHref,
  parsePackageQuery,
  withFilter,
} from "@/app/lib/package-query"
import type { Category } from "@/app/lib/types"
import {
  PackageFilters,
  PackageToolbar,
} from "@/components/packages/package-filters"
import { PackageGridSkeleton } from "@/components/packages/package-grid-skeleton"
import { PackageResults } from "@/components/packages/package-results"

export const metadata: Metadata = {
  title: "Catering packages",
  description:
    "Search and compare fixed-price catering packages from caterers in Dhaka.",
}

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const query = parsePackageQuery(await searchParams)
  const [categoryData, range] = await Promise.all([
    serverApi<{ categories: Category[] }>("/api/categories", {
      revalidate: 300,
    }),
    serverApi<{ min: number; max: number }>("/api/packages/price-range", {
      revalidate: 300,
    }),
  ])
  const categories = (categoryData?.categories ?? []).toSorted(
    (a, b) => b.packageCount - a.packageCount
  )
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
    <div className="bg-linear-to-b from-oat/60 via-background to-background">
      <div className="mx-auto w-full max-w-7xl px-5 pt-12 pb-20 sm:px-8 lg:pt-16 lg:pb-28">
        <header className="max-w-2xl">
          <p className="text-sm font-bold tracking-[0.18em] text-terracotta uppercase">
            Catering packages
          </p>
          <h1 className="mt-3 font-heading text-4xl leading-tight font-semibold text-balance sm:text-5xl">
            {category ? category.name : "Find catering for your event"}
          </h1>
          <p className="mt-4 text-lg leading-8 text-pretty text-muted-foreground">
            {category?.description ??
              "Every package has a fixed price per guest and a full menu. Pick one, send a request, and the caterer confirms."}
          </p>
        </header>

        <div className="mt-10">
          <PackageToolbar key={`${query.search}-${query.sort}`} query={query} />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_1fr]">
          <aside
            aria-label="Filters"
            className="lg:sticky lg:top-24 lg:self-start"
          >
            <PackageFilters
              query={query}
              categories={categories}
              range={range}
            />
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
                    href={packagesHref({ sort: query.sort })}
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
    </div>
  )
}
