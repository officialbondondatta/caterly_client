import type { Metadata } from "next"
import { Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { Star } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt, count } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { AdminPackage, AdminPackageList } from "@/app/lib/types"
import {
  EmptyList,
  firstParam,
  ListFilters,
  listHref,
  pickParam,
} from "@/components/admin/list-filters"
import { PackageModeration } from "@/components/admin/package-moderation"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/packages/pagination"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "All packages" }

const BASE = "/dashboard/admin/packages"
const PAGE_SIZE = 10
const SHOW = ["all", "visible", "hidden", "featured", "removed"] as const
const SORTS = ["newest", "popular", "price_asc", "price_desc"] as const
const DEFAULTS = { show: "all", sort: "newest" }

type Query = {
  show: (typeof SHOW)[number]
  sort: (typeof SORTS)[number]
  search: string
  page: number
}

// Each chip maps to the API's visibility, status and featured filters.
const FILTERS: Record<Query["show"], Record<string, string>> = {
  all: { status: "active" },
  visible: { status: "active", visibility: "visible" },
  hidden: { status: "active", visibility: "hidden" },
  featured: { status: "active", featured: "true" },
  removed: { status: "archived" },
}

function badges(p: AdminPackage) {
  if (p.isArchived) return [{ label: "Removed", tone: "bg-muted" }]
  const list = []
  if (p.isFeatured)
    list.push({ label: "Featured", tone: "bg-honey/25 text-espresso" })
  if (!p.isVisible)
    list.push({ label: "Hidden", tone: "bg-destructive/10 text-destructive" })
  if (!p.isAvailable)
    list.push({ label: "Paused by caterer", tone: "bg-muted" })
  if (p.managerInactive)
    list.push({ label: "Caterer inactive", tone: "bg-muted" })
  return list
}

export default async function AdminPackagesPage({
  searchParams,
}: PageProps<"/dashboard/admin/packages">) {
  await requireRole("Admin")
  const params = await searchParams
  const query: Query = {
    show: pickParam(params.show, SHOW),
    sort: pickParam(params.sort, SORTS),
    search: firstParam(params.search)?.trim().slice(0, 80) ?? "",
    page: Math.max(1, Math.floor(Number(firstParam(params.page))) || 1),
  }

  return (
    <>
      <PageHeader
        title="Packages"
        description="Every package on Caterly. Feature the best ones on the home page, or hide one that breaks the rules."
      />
      <div className="mt-8">
        <ListFilters
          base={BASE}
          query={query}
          defaults={DEFAULTS}
          searchLabel="Search by package name"
          chips={{
            key: "show",
            label: "Filter packages",
            options: [
              { value: "all", label: "All" },
              { value: "visible", label: "Visible" },
              { value: "hidden", label: "Hidden" },
              { value: "featured", label: "Featured" },
              { value: "removed", label: "Removed" },
            ],
          }}
          sorts={{
            key: "sort",
            options: [
              { value: "newest", label: "Newest" },
              { value: "popular", label: "Most booked" },
              { value: "price_asc", label: "Lowest price" },
              { value: "price_desc", label: "Highest price" },
            ],
          }}
        />
      </div>
      <Suspense
        key={listHref(BASE, query, DEFAULTS)}
        fallback={<ListSkeleton />}
      >
        <PackageList query={query} />
      </Suspense>
    </>
  )
}

async function PackageList({ query }: { query: Query }) {
  const data = await serverApi<AdminPackageList>("/api/admin/packages", {
    auth: true,
    query: {
      ...FILTERS[query.show],
      search: query.search || undefined,
      sort: query.sort,
      page: query.page,
      limit: PAGE_SIZE,
    },
  })

  if (!data) {
    return (
      <EmptyList>
        Packages couldn&apos;t be loaded. Refresh the page to try again.
      </EmptyList>
    )
  }
  if (data.total === 0) {
    return (
      <EmptyList>
        {query.search ? (
          <>
            No packages match &ldquo;{query.search}&rdquo;.{" "}
            <Link
              href={listHref(BASE, { ...query, search: "", page: 1 }, DEFAULTS)}
              className="font-semibold text-terracotta hover:underline"
            >
              Clear search
            </Link>
          </>
        ) : query.show === "all" ? (
          "No packages yet. Caterers add them from their dashboard."
        ) : (
          `No ${query.show} packages.`
        )}
      </EmptyList>
    )
  }
  if (data.packages.length === 0) {
    return (
      <EmptyList>
        There is no page {query.page}.{" "}
        <Link
          href={listHref(BASE, { ...query, page: 1 }, DEFAULTS)}
          className="font-semibold text-terracotta hover:underline"
        >
          Go to page 1
        </Link>
      </EmptyList>
    )
  }

  return (
    <>
      <p className="mt-6 text-sm text-muted-foreground">
        {count(data.total)} {data.total === 1 ? "package" : "packages"}
      </p>
      <ul className="mt-3 space-y-3">
        {data.packages.map((p) => (
          <li
            key={p._id}
            className={cn(
              "flex flex-col gap-4 rounded-3xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:p-5",
              (p.isArchived || !p.isVisible) && "bg-card/60"
            )}
          >
            <Image
              src={p.image}
              alt=""
              width={160}
              height={112}
              className={cn(
                "aspect-video w-full shrink-0 rounded-2xl object-cover sm:aspect-4/3 sm:w-32",
                (p.isArchived || !p.isVisible) && "opacity-70 grayscale-30"
              )}
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-heading text-lg font-semibold">{p.name}</p>
                {badges(p).map((b) => (
                  <span
                    key={b.label}
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      b.tone
                    )}
                  >
                    {b.label}
                  </span>
                ))}
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">
                <Link
                  href={`/dashboard/admin/managers/${p.managerId}`}
                  className="font-semibold text-foreground hover:underline"
                >
                  {p.businessName}
                </Link>
                {p.category?.name && ` · ${p.category.name}`}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                <span>
                  {bdt(p.pricePerPerson)} per guest, from {p.minGuests}
                </span>
                <span>
                  {count(p.bookingCount ?? 0)}{" "}
                  {p.bookingCount === 1 ? "booking" : "bookings"}
                </span>
                {p.rating?.count ? (
                  <span className="inline-flex items-center gap-1">
                    <Star
                      aria-hidden
                      size={14}
                      className="fill-honey text-honey"
                    />
                    {p.rating.average.toFixed(1)} ({p.rating.count})
                  </span>
                ) : (
                  <span>No reviews</span>
                )}
              </p>
              <div className="mt-3">
                <PackageModeration
                  id={p._id}
                  name={p.name}
                  isVisible={p.isVisible}
                  isFeatured={!!p.isFeatured}
                  isArchived={p.isArchived}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(page) => listHref(BASE, { ...query, page }, DEFAULTS)}
      />
    </>
  )
}

function ListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading packages"
      className="mt-9 animate-pulse space-y-3"
    >
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="h-36 rounded-3xl bg-muted" />
      ))}
    </div>
  )
}
