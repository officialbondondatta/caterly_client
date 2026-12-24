import type { Metadata } from "next"
import { loadPackageFilters } from "@/app/lib/packages"
import { parsePackageQuery } from "@/app/lib/package-query"
import { PageHeader } from "@/components/dashboard/page-header"
import { PackageBrowser } from "@/components/packages/package-browser"

export const metadata: Metadata = { title: "Explore packages" }

export default async function ExplorePackagesPage({
  searchParams,
}: PageProps<"/dashboard/customer/packages">) {
  const query = parsePackageQuery(
    await searchParams,
    "/dashboard/customer/packages"
  )
  const { categories, range } = await loadPackageFilters()
  return (
    <>
      <PageHeader
        title="Explore packages"
        description="Search by name, filter by occasion and price, then open a package to book it."
      />
      <div className="mt-8">
        <PackageBrowser query={query} categories={categories} range={range} />
      </div>
    </>
  )
}
