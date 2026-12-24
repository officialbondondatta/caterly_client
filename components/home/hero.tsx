import Link from "next/link"
import Form from "next/form"
import { Search } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt, count } from "@/app/lib/format"
import type { Category, PackageCard, PackageList } from "@/app/lib/types"
import { buttonVariants } from "@/components/ui/button"
import { HeroReveal, HeroRevealItem } from "./hero-reveal"
import { HeroVisual } from "./hero-visual"

export async function Hero() {
  // Each call fails soft: the hero still renders if the API is down.
  const [featured, categories, list, range] = await Promise.all([
    serverApi<{ packages: PackageCard[] }>("/api/packages/featured", {
      revalidate: 300,
    }),
    serverApi<{ categories: Category[] }>("/api/categories", {
      revalidate: 300,
    }),
    serverApi<PackageList>("/api/packages", {
      query: { limit: 24 },
      revalidate: 300,
    }),
    serverApi<{ min: number; max: number }>("/api/packages/price-range", {
      revalidate: 300,
    }),
  ])

  const caterers = new Set(
    list?.packages.map((p) => p.businessName).filter(Boolean)
  ).size
  const stats = [
    list && { value: count(list.total), label: "packages" },
    caterers > 0 && {
      value: count(caterers),
      label: caterers === 1 ? "caterer" : "caterers",
    },
    range?.min && { value: `from ${bdt(range.min)}`, label: "per guest" },
  ].filter(Boolean) as { value: string; label: string }[]

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-oat/70 via-background to-background">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-32 size-[34rem] rounded-full bg-honey/15 blur-3xl"
      />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pt-12 pb-20 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-20 lg:pb-28">
        <HeroReveal>
          <HeroRevealItem>
            <p className="inline-flex items-center gap-2 rounded-full border border-terracotta/20 bg-card/70 px-4 py-1.5 text-sm font-semibold text-terracotta">
              <span className="size-2 rounded-full bg-olive" aria-hidden />
              Catering in Dhaka
            </p>
          </HeroRevealItem>
          <HeroRevealItem fade={false}>
            <h1 className="mt-6 font-heading text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Food for your event, from{" "}
              <span className="text-terracotta italic">local caterers</span>
            </h1>
          </HeroRevealItem>
          <HeroRevealItem fade={false}>
            <p className="mt-6 max-w-xl text-lg leading-8 text-pretty text-muted-foreground">
              Compare fixed-price packages for weddings, birthdays and office
              events. Check the menu, send a booking request, and pay once the
              event is done.
            </p>
          </HeroRevealItem>

          <HeroRevealItem>
            <Form
              action="/packages"
              role="search"
              className="mt-9 flex max-w-xl items-center gap-2 rounded-full border border-border bg-card p-2 shadow-lg shadow-espresso/5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20"
            >
              <Search
                aria-hidden
                size={20}
                className="ml-3 shrink-0 text-muted-foreground"
              />
              <label htmlFor="hero-search" className="sr-only">
                Search packages
              </label>
              <input
                id="hero-search"
                name="search"
                type="search"
                placeholder="Try kacchi, BBQ or office lunch"
                className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-muted-foreground/70"
              />
              <button
                type="submit"
                className={buttonVariants({ className: "shrink-0" })}
              >
                Search
              </button>
            </Form>
          </HeroRevealItem>

          {categories?.categories.length ? (
            <HeroRevealItem>
              <ul
                className="mt-5 flex flex-wrap gap-2"
                aria-label="Browse by category"
              >
                {categories.categories.map((c) => (
                  <li key={c._id}>
                    <Link
                      href={`/packages?category=${c.slug}`}
                      className="inline-block rounded-full border border-border bg-card/60 px-3.5 py-1.5 text-sm font-medium text-foreground/80 transition-colors hover:border-terracotta/40 hover:bg-terracotta/8 hover:text-terracotta"
                    >
                      {c.name.replace(/ Catering$/, "")}
                    </Link>
                  </li>
                ))}
              </ul>
            </HeroRevealItem>
          ) : null}

          {stats.length > 0 && (
            <HeroRevealItem>
              <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-border/70 pt-7">
                {stats.map((s) => (
                  <div key={s.label} className="flex flex-col-reverse">
                    <dt className="text-sm text-muted-foreground">{s.label}</dt>
                    <dd className="font-heading text-2xl font-semibold">
                      {s.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </HeroRevealItem>
          )}
        </HeroReveal>

        <HeroVisual packages={(featured?.packages ?? []).slice(0, 3)} />
      </div>
    </section>
  )
}
