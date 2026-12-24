import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import type { PackageCard as PackageCardData } from "@/app/lib/types"
import { buttonVariants } from "@/components/ui/button"
import { Reveal } from "@/components/motion/reveal"
import { PackageCard } from "@/components/packages/package-card"
import { SectionHeading } from "./section-heading"

export async function FeaturedPackages() {
  const data = await serverApi<{ packages: PackageCardData[] }>(
    "/api/packages/featured",
    {
      query: { limit: 6 },
      revalidate: 300,
    }
  )
  const packages = data?.packages ?? []

  return (
    <section
      aria-labelledby="featured-heading"
      className="mx-auto w-full max-w-7xl px-5 pt-6 pb-20 sm:px-8 lg:pt-8 lg:pb-28"
    >
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <Reveal>
          <SectionHeading
            eyebrow="Popular right now"
            title={<span id="featured-heading">Featured packages</span>}
          >
            Picked by the Caterly team from packages that customers book and
            rate well.
          </SectionHeading>
        </Reveal>
        <Reveal delay={0.1}>
          <Link
            href="/packages"
            className={buttonVariants({
              variant: "outline",
              className: "shrink-0",
            })}
          >
            View all packages
            <ArrowRight aria-hidden size={17} />
          </Link>
        </Reveal>
      </div>

      {packages.length ? (
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg, i) => (
            <li key={pkg._id}>
              <Reveal delay={(i % 3) * 0.08} className="h-full">
                <PackageCard pkg={pkg} />
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-12 rounded-3xl border border-dashed border-border bg-card/50 p-10 text-center text-muted-foreground">
          {data
            ? "No packages are listed yet. Check back soon."
            : "Packages couldn't be loaded right now. Refresh to try again."}
        </p>
      )}
    </section>
  )
}
