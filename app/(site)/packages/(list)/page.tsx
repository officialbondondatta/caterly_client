import type { Metadata } from "next"
import { loadPackageFilters } from "@/app/lib/packages"
import { parsePackageQuery } from "@/app/lib/package-query"
import { PackageBrowser } from "@/components/packages/package-browser"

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
  const { categories, range } = await loadPackageFilters()
  const category = categories.find((c) => c.slug === query.category)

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
          <PackageBrowser query={query} categories={categories} range={range} />
        </div>
      </div>
    </div>
  )
}
