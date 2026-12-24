import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import type { Category } from "@/app/lib/types"
import { CategoryIcon } from "@/components/categories/category-icon"
import { Reveal } from "@/components/motion/reveal"
import { cn } from "@/lib/utils"
import { SectionHeading } from "./section-heading"

export async function BrowseCategories() {
  const data = await serverApi<{ categories: Category[] }>("/api/categories", {
    revalidate: 300,
  })
  // Busiest categories first; the first one gets the large tile.
  const categories = [...(data?.categories ?? [])].sort(
    (a, b) => b.packageCount - a.packageCount
  )
  if (!categories.length) return null

  return (
    <section
      aria-labelledby="categories-heading"
      className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:py-28"
    >
      <Reveal>
        <SectionHeading
          eyebrow="Browse by occasion"
          title={<span id="categories-heading">What are you planning?</span>}
        >
          Every package belongs to one occasion, so you only see menus that fit
          your event.
        </SectionHeading>
      </Reveal>

      <ul className="mt-12 grid auto-rows-[15rem] gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c, i) => (
          <li
            key={c._id}
            className={cn(
              i === 0 && "sm:col-span-2 lg:col-span-1 lg:row-span-2"
            )}
          >
            <Reveal delay={(i % 3) * 0.08} className="h-full">
              <Link
                href={`/packages?category=${c.slug}`}
                className="group relative flex h-full flex-col justify-end overflow-hidden rounded-3xl bg-espresso p-6 text-linen focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {c.image && (
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes={
                      i === 0
                        ? "(min-width: 1024px) 400px, 100vw"
                        : "(min-width: 1024px) 400px, 50vw"
                    }
                    className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <div
                  aria-hidden
                  className="absolute inset-0 bg-linear-to-t from-ink/95 via-ink/55 to-ink/5"
                />

                <span className="absolute top-5 left-5 grid size-11 place-items-center rounded-2xl bg-linen/90 text-terracotta backdrop-blur">
                  <CategoryIcon name={c.icon} />
                </span>
                <span
                  aria-hidden
                  className="absolute top-5 right-5 grid size-10 place-items-center rounded-full bg-linen/15 text-linen backdrop-blur transition-colors group-hover:bg-terracotta"
                >
                  <ArrowUpRight size={18} />
                </span>

                <div className="relative">
                  <p className="inline-block rounded-full bg-honey px-2.5 py-0.5 text-xs font-bold text-ink">
                    {c.packageCount}{" "}
                    {c.packageCount === 1 ? "package" : "packages"}
                  </p>
                  <h3 className="mt-2 font-heading text-2xl font-semibold text-linen">
                    {c.name}
                  </h3>
                  {c.description && (
                    <p
                      className={cn(
                        "mt-2 text-sm leading-6 text-linen/75",
                        i === 0 ? "line-clamp-3" : "line-clamp-2"
                      )}
                    >
                      {c.description}
                    </p>
                  )}
                </div>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
