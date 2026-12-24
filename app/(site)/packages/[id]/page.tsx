import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronRight, Info, Star } from "lucide-react"
import { serverFetch } from "@/app/lib/api-server"
import { count } from "@/app/lib/format"
import { packagesHref } from "@/app/lib/package-query"
import { isRole } from "@/app/lib/roles"
import { getSession } from "@/app/lib/session"
import type { PackageDetail } from "@/app/lib/types"
import { BookingCard } from "@/components/packages/booking-card"
import { CatererCard } from "@/components/packages/caterer-card"
import { PackageGallery } from "@/components/packages/package-gallery"
import { PackageMenu } from "@/components/packages/package-menu"
import { PackageReviews } from "@/components/packages/package-reviews"
import { SimilarPackages } from "@/components/packages/similar-packages"

async function loadPackage(id: string) {
  const result = await serverFetch<{ package: PackageDetail }>(
    `/api/packages/${id}`
  )
  if (result.ok) return result.data.package
  // 400 is an invalid id, 404 a missing or hidden package.
  if (result.status === 400 || result.status === 404) notFound()
  throw new Error(`Package request failed with status ${result.status}`)
}

export async function generateMetadata({
  params,
}: PageProps<"/packages/[id]">): Promise<Metadata> {
  const pkg = await loadPackage((await params).id)
  return { title: pkg.name, description: pkg.description }
}

export default async function PackagePage({
  params,
}: PageProps<"/packages/[id]">) {
  const { id } = await params
  const [pkg, session] = await Promise.all([loadPackage(id), getSession()])
  const role = session
    ? isRole(session.user.role)
      ? session.user.role
      : "Customer"
    : null
  const caterer = pkg.manager
  const rated = (pkg.rating?.count ?? 0) > 0

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pt-8 pb-20 sm:px-8 lg:pb-28">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link
              href="/packages"
              className="hover:text-foreground hover:underline"
            >
              Packages
            </Link>
          </li>
          {pkg.category && (
            <li className="flex items-center gap-1.5">
              <ChevronRight aria-hidden size={14} />
              <Link
                href={packagesHref({ category: pkg.category.slug })}
                className="hover:text-foreground hover:underline"
              >
                {pkg.category.name.replace(/ Catering$/, "")}
              </Link>
            </li>
          )}
          <li className="flex items-center gap-1.5">
            <ChevronRight aria-hidden size={14} />
            <span aria-current="page" className="font-semibold text-foreground">
              {pkg.name}
            </span>
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_24rem]">
        <div>
          <PackageGallery
            images={[pkg.image, ...pkg.gallery].filter(Boolean)}
            name={pkg.name}
          />
          <header className="mt-8">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {pkg.category && (
                <span className="rounded-full bg-terracotta/10 px-3 py-1 font-semibold text-terracotta-deep">
                  {pkg.category.name}
                </span>
              )}
              {pkg.isFeatured && (
                <span className="rounded-full bg-honey px-3 py-1 font-bold text-ink">
                  Featured
                </span>
              )}
            </div>
            <h1 className="mt-4 font-heading text-4xl leading-tight font-semibold text-balance sm:text-5xl">
              {pkg.name}
            </h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
              {caterer && (
                <span className="font-semibold text-olive">
                  {caterer.businessName ?? caterer.name}
                </span>
              )}
              {rated ? (
                <span className="inline-flex items-center gap-1">
                  <Star
                    aria-hidden
                    size={16}
                    className="fill-honey text-honey"
                  />
                  <span className="font-semibold text-foreground">
                    {pkg.rating!.average.toFixed(1)}
                  </span>
                  <a href="#reviews" className="hover:underline">
                    ({pkg.rating!.count}{" "}
                    {pkg.rating!.count === 1 ? "review" : "reviews"})
                  </a>
                </span>
              ) : (
                <span>No reviews yet</span>
              )}
              {(pkg.bookingCount ?? 0) > 0 && (
                <span>Booked {count(pkg.bookingCount!)} times</span>
              )}
            </p>
            <p className="mt-6 text-lg leading-8 text-pretty">
              {pkg.description}
            </p>
          </header>
        </div>

        <aside
          aria-label="Price and booking"
          className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
        >
          <BookingCard pkg={pkg} role={role} />
        </aside>

        <div className="space-y-16">
          <section aria-labelledby="menu-heading">
            <h2
              id="menu-heading"
              className="font-heading text-3xl font-semibold"
            >
              What&apos;s on the menu
            </h2>
            <p className="mt-2 text-muted-foreground">
              {pkg.menuItems.length}{" "}
              {pkg.menuItems.length === 1 ? "dish" : "dishes"}, served to every
              guest.
            </p>
            <PackageMenu items={pkg.menuItems} />
            {pkg.additionalInfo && (
              <p className="mt-8 flex gap-3 rounded-2xl bg-oat/60 p-5 text-sm leading-6">
                <Info
                  aria-hidden
                  size={18}
                  className="mt-0.5 shrink-0 text-olive"
                />
                <span>
                  <span className="font-semibold">Good to know: </span>
                  {pkg.additionalInfo}
                </span>
              </p>
            )}
          </section>

          {caterer && (
            <section aria-labelledby="caterer-heading">
              <h2
                id="caterer-heading"
                className="font-heading text-3xl font-semibold"
              >
                About the caterer
              </h2>
              <div className="mt-6">
                <CatererCard caterer={caterer} />
              </div>
            </section>
          )}

          <section
            id="reviews"
            aria-labelledby="reviews-heading"
            className="scroll-mt-24"
          >
            <h2
              id="reviews-heading"
              className="font-heading text-3xl font-semibold"
            >
              Reviews
            </h2>
            <Suspense
              fallback={
                <div className="mt-6 h-48 animate-pulse rounded-3xl bg-muted" />
              }
            >
              <PackageReviews packageId={pkg._id} />
            </Suspense>
          </section>
        </div>
      </div>

      <Suspense>
        <SimilarPackages packageId={pkg._id} category={pkg.category} />
      </Suspense>
    </div>
  )
}
