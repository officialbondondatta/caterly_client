import Link from "next/link"
import { serverApi } from "@/app/lib/api-server"
import { packagesHref } from "@/app/lib/package-query"
import type { PackageList } from "@/app/lib/types"
import { PackageCard } from "./package-card"

export async function SimilarPackages({
  packageId,
  category,
}: {
  packageId: string
  category?: { slug: string; name: string }
}) {
  if (!category) return null
  const data = await serverApi<PackageList>("/api/packages", {
    query: { category: category.slug, sort: "popular", limit: 4 },
    revalidate: 300,
  })
  const packages = (data?.packages ?? [])
    .filter((p) => p._id !== packageId)
    .slice(0, 3)
  if (!packages.length) return null

  return (
    <section aria-labelledby="similar-heading" className="mt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="similar-heading"
          className="font-heading text-3xl font-semibold"
        >
          More {category.name.replace(/ Catering$/, "").toLowerCase()} packages
        </h2>
        <Link
          href={packagesHref({ category: category.slug })}
          className="text-sm font-bold text-terracotta underline-offset-4 hover:underline"
        >
          See all
        </Link>
      </div>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {packages.map((pkg) => (
          <li key={pkg._id}>
            <PackageCard pkg={pkg} />
          </li>
        ))}
      </ul>
    </section>
  )
}
