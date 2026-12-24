import type { Metadata } from "next"
import Form from "next/form"
import Image from "next/image"
import Link from "next/link"
import { ChefHat, Plus, Search, Star } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt, count, eventDay } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { ManagerPackage } from "@/app/lib/types"
import { PageHeader } from "@/components/dashboard/page-header"
import { PackageActions } from "@/components/manager/package-actions"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "My packages" }

const BASE = "/dashboard/manager/packages"

const STATUSES = [
  { slug: "all", label: "All" },
  { slug: "open", label: "Open" },
  { slug: "paused", label: "Paused" },
  { slug: "hidden", label: "Hidden by admin" },
  { slug: "removed", label: "Removed" },
] as const
type StatusSlug = (typeof STATUSES)[number]["slug"]

function statusOf(p: ManagerPackage): Exclude<StatusSlug, "all"> {
  if (p.isArchived) return "removed"
  if (!p.isVisible) return "hidden"
  return p.isAvailable ? "open" : "paused"
}

const badge: Record<Exclude<StatusSlug, "all">, string> = {
  open: "bg-olive/15 text-olive",
  paused: "bg-honey/20 text-espresso dark:text-honey",
  hidden: "bg-destructive/10 text-destructive",
  removed: "bg-muted text-muted-foreground",
}

function href(status: StatusSlug, search?: string) {
  const params = new URLSearchParams()
  if (status !== "all") params.set("status", status)
  if (search) params.set("search", search)
  const qs = params.toString()
  return qs ? `${BASE}?${qs}` : BASE
}

export default async function ManagerPackagesPage({
  searchParams,
}: PageProps<"/dashboard/manager/packages">) {
  await requireRole("Catering Manager")
  const params = await searchParams
  const first = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v
  const status: StatusSlug =
    STATUSES.find((s) => s.slug === first(params.status))?.slug ?? "all"
  const search = first(params.search)?.trim().slice(0, 80) ?? ""

  const [active, removed] = await Promise.all([
    serverApi<{ packages: ManagerPackage[] }>("/api/manager/packages", {
      auth: true,
    }),
    serverApi<{ packages: ManagerPackage[] }>("/api/manager/packages", {
      auth: true,
      query: { archived: "true" },
    }),
  ])

  const header = (
    <PageHeader
      title="My packages"
      description="Packages customers can book, with their price, menu and status."
      actions={
        <Link href={`${BASE}/new`} className={buttonVariants()}>
          <Plus aria-hidden />
          New package
        </Link>
      }
    />
  )

  if (!active || !removed) {
    return (
      <>
        {header}
        <p className="mt-8 rounded-3xl border border-dashed border-border bg-card/50 p-10 text-center text-muted-foreground">
          Your packages couldn&apos;t be loaded right now. Refresh the page to
          try again.
        </p>
      </>
    )
  }

  const all = [...active.packages, ...removed.packages]
  const counts = Object.fromEntries(
    STATUSES.map((s) => [
      s.slug,
      s.slug === "all"
        ? active.packages.length
        : all.filter((p) => statusOf(p) === s.slug).length,
    ])
  )
  const pool = status === "removed" ? removed.packages : active.packages
  const needle = search.toLowerCase()
  const shown = pool.filter(
    (p) =>
      (status === "all" || status === "removed" || statusOf(p) === status) &&
      (!needle || p.name.toLowerCase().includes(needle))
  )

  if (all.length === 0) {
    return (
      <>
        {header}
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-border bg-card px-6 py-16 text-center">
          <ChefHat aria-hidden size={40} className="text-terracotta" />
          <h2 className="mt-4 font-heading text-2xl font-semibold">
            No packages yet
          </h2>
          <p className="mt-2 max-w-md text-muted-foreground">
            A package has a price per guest, a minimum guest count and a menu.
            Customers can book it as soon as you create it.
          </p>
          <Link
            href={`${BASE}/new`}
            className={buttonVariants({ className: "mt-6" })}
          >
            Create your first package
          </Link>
        </div>
      </>
    )
  }

  return (
    <>
      {header}

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav
          aria-label="Filter by status"
          className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0"
        >
          <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
            {STATUSES.map((s) => (
              <li key={s.slug}>
                <Link
                  href={href(s.slug, search)}
                  scroll={false}
                  aria-current={s.slug === status ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
                    s.slug === status
                      ? "border-espresso bg-espresso text-cream dark:border-cream dark:bg-cream dark:text-espresso"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  )}
                >
                  {s.label}
                  <span className="tabular-nums opacity-70">
                    {counts[s.slug]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Form action={BASE} scroll={false} className="relative lg:w-72">
          {status !== "all" && (
            <input type="hidden" name="status" value={status} />
          )}
          <Search
            aria-hidden
            size={18}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            name="search"
            defaultValue={search}
            aria-label="Search your packages"
            placeholder="Search by name"
            className="h-11 w-full rounded-full border border-input bg-card pr-4 pl-11 text-sm placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none"
          />
        </Form>
      </div>

      {shown.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center text-muted-foreground">
          {search ? (
            <>
              No packages match &ldquo;{search}&rdquo;.{" "}
              <Link
                href={href(status)}
                className="font-semibold text-terracotta hover:underline"
              >
                Clear search
              </Link>
            </>
          ) : status === "removed" ? (
            "You haven't removed any packages."
          ) : (
            "No packages with this status."
          )}
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {shown.map((p) => {
            const state = statusOf(p)
            return (
              <li
                key={p._id}
                className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-4 sm:flex-row sm:p-5"
              >
                <Image
                  src={p.image}
                  alt=""
                  width={176}
                  height={132}
                  className={cn(
                    "aspect-4/3 w-full shrink-0 rounded-2xl object-cover sm:w-44",
                    state === "removed" && "grayscale"
                  )}
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 className="font-heading text-xl font-semibold">
                      {p.name}
                    </h2>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-bold",
                        badge[state]
                      )}
                    >
                      {STATUSES.find((s) => s.slug === state)!.label}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {p.category?.name ?? "No occasion"} ·{" "}
                    {bdt(p.pricePerPerson)} per guest · from{" "}
                    {count(p.minGuests)} guests · {p.menuItemCount ?? 0} dishes
                  </p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span>
                      <span className="font-semibold">
                        {count(p.bookingCount ?? 0)}
                      </span>{" "}
                      {p.bookingCount === 1 ? "booking" : "bookings"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star
                        aria-hidden
                        size={14}
                        className="fill-honey text-honey"
                      />
                      {p.rating?.count ? (
                        <>
                          <span className="font-semibold">
                            {p.rating.average.toFixed(1)}
                          </span>
                          <span className="text-muted-foreground">
                            ({p.rating.count})
                          </span>
                        </>
                      ) : (
                        <span className="text-muted-foreground">
                          No reviews yet
                        </span>
                      )}
                    </span>
                    {p.updatedAt && (
                      <span className="text-muted-foreground">
                        {state === "removed" ? "Removed" : "Updated"}{" "}
                        {eventDay(p.updatedAt)}
                      </span>
                    )}
                  </p>
                  {state === "hidden" && (
                    <p className="mt-2 text-sm text-destructive">
                      An admin has hidden this package from customers. Contact
                      Caterly support to find out why.
                    </p>
                  )}
                  {state !== "removed" && (
                    <div className="mt-auto pt-4">
                      <PackageActions
                        id={p._id}
                        name={p.name}
                        isAvailable={p.isAvailable}
                        isVisible={p.isVisible}
                      />
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
