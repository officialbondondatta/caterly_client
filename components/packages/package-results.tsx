import Link from "next/link"
import { SearchX } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { count } from "@/app/lib/format"
import {
  PAGE_SIZE,
  packagesHref,
  withFilter,
  type PackageQuery,
} from "@/app/lib/package-query"
import type { PackageList } from "@/app/lib/types"
import { buttonVariants } from "@/components/ui/button"
import { PackageCard } from "./package-card"
import { Pagination } from "./pagination"

export async function PackageResults({ query }: { query: PackageQuery }) {
  const data = await serverApi<PackageList>("/api/packages", {
    query: {
      search: query.search,
      category: query.category,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      sort: query.sort,
      page: query.page,
      limit: PAGE_SIZE,
    },
  })

  if (!data) {
    return (
      <Notice title="Packages couldn't be loaded">
        Something went wrong on our side. Refresh the page to try again.
      </Notice>
    )
  }

  const filtered = !!(
    query.search ||
    query.category ||
    query.minPrice !== undefined ||
    query.maxPrice !== undefined
  )

  if (data.total === 0) {
    return (
      <Notice title="No packages match">
        {filtered
          ? "Try a different name, another occasion or a wider price range."
          : "No packages are listed yet."}
        {filtered && (
          <Link
            href={packagesHref({ base: query.base })}
            className={buttonVariants({
              variant: "outline",
              className: "mt-5",
            })}
          >
            Clear all filters
          </Link>
        )}
      </Notice>
    )
  }

  if (data.packages.length === 0) {
    return (
      <Notice title={`There is no page ${query.page}`}>
        These results only go up to page {data.totalPages}.
        <Link
          href={withFilter(query, { page: 1 })}
          className={buttonVariants({ variant: "outline", className: "mt-5" })}
        >
          Go to page 1
        </Link>
      </Notice>
    )
  }

  const from = (data.page - 1) * data.limit + 1
  const to = from + data.packages.length - 1

  return (
    <div className="@container">
      <p aria-live="polite" className="text-sm text-muted-foreground">
        Showing{" "}
        <span className="font-semibold text-foreground">
          {from} to {to}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-foreground">
          {count(data.total)}
        </span>{" "}
        {data.total === 1 ? "package" : "packages"}
      </p>
      <ul className="mt-6 grid gap-6 @xl:grid-cols-2 @4xl:grid-cols-3">
        {data.packages.map((pkg) => (
          <li key={pkg._id}>
            <PackageCard pkg={pkg} />
          </li>
        ))}
      </ul>
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(page) => packagesHref({ ...query, page })}
      />
    </div>
  )
}

function Notice({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
      <SearchX aria-hidden size={36} className="text-terracotta" />
      <h2 className="mt-4 font-heading text-2xl font-semibold">{title}</h2>
      <div className="mt-2 flex max-w-sm flex-col items-center text-muted-foreground">
        {children}
      </div>
    </div>
  )
}
