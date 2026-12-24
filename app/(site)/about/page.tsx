import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ChefHat, ShieldCheck, UserRound } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { count } from "@/app/lib/format"
import type { Category, PackageCard, PackageList } from "@/app/lib/types"
import { buttonVariants } from "@/components/ui/button"
import { Reveal } from "@/components/motion/reveal"

export const metadata: Metadata = {
  title: "About",
  description:
    "Caterly is a catering booking site for Dhaka. Fixed prices per guest, caterers checked by our team, and payment after the event.",
}

const roles = [
  {
    icon: UserRound,
    title: "Customers",
    points: [
      "Browse packages and see the full menu before booking.",
      "Send a request with the date, address and guest count.",
      "Follow the booking in the dashboard and pay after the event.",
      "Leave a review once the booking is paid.",
    ],
  },
  {
    icon: ChefHat,
    title: "Caterers",
    points: [
      "List packages with a menu, minimum guests and price per guest.",
      "Accept or decline requests, then update the event as it moves along.",
      "See upcoming events, payments received and reviews in one place.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "The Caterly team",
    points: [
      "Sets up caterer accounts after talking to each business.",
      "Checks packages and can hide ones that break the rules.",
      "Keeps an eye on bookings and payments across the site.",
    ],
  },
]

export default async function AboutPage() {
  const [list, categories, featured] = await Promise.all([
    serverApi<PackageList>("/api/packages", {
      query: { limit: 24 },
      revalidate: 300,
    }),
    serverApi<{ categories: Category[] }>("/api/categories", {
      revalidate: 300,
    }),
    serverApi<{ packages: PackageCard[] }>("/api/packages/featured", {
      query: { limit: 2 },
      revalidate: 300,
    }),
  ])

  const packages = list?.packages ?? []
  const stats = [
    list && { value: count(list.total), label: "packages listed" },
    packages.length > 0 && {
      value: count(
        new Set(packages.map((p) => p.businessName).filter(Boolean)).size
      ),
      label: "caterers",
    },
    categories && {
      value: count(categories.categories.length),
      label: "kinds of event",
    },
    packages.length > 0 && {
      value: count(packages.reduce((sum, p) => sum + (p.rating?.count ?? 0), 0)),
      label: "reviews from paid bookings",
    },
  ].filter(Boolean) as { value: string; label: string }[]
  const photos = (featured?.packages ?? []).map((p) => p.image).filter(Boolean)

  return (
    <div>
      <section className="bg-linear-to-b from-oat/60 via-background to-background">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pt-12 pb-20 sm:px-8 lg:grid-cols-2 lg:pt-16 lg:pb-24">
          <div>
            <p className="text-sm font-bold tracking-[0.18em] text-terracotta uppercase">
              About Caterly
            </p>
            <h1 className="mt-3 font-heading text-4xl leading-tight font-semibold text-balance sm:text-5xl">
              Booking food for an event shouldn&apos;t take ten phone calls
            </h1>
            <div className="mt-6 space-y-4 text-lg leading-8 text-pretty text-muted-foreground">
              <p>
                Planning a holud or an office lunch in Dhaka usually means
                calling caterers one by one, asking for a menu, and getting a
                different price each time. Caterly puts those menus and prices
                in one place.
              </p>
              <p>
                Every package has a fixed price per guest and a full list of
                dishes. You send a request, the caterer confirms, and you pay
                once the food has been served.
              </p>
            </div>
          </div>

          {photos.length > 0 && (
            <div className="relative grid grid-cols-5 gap-4">
              <div className="relative col-span-3 aspect-[3/4] overflow-hidden rounded-3xl bg-oat">
                <Image
                  src={photos[0]}
                  alt=""
                  fill
                  preload
                  sizes="(min-width: 1024px) 360px, 60vw"
                  className="object-cover"
                />
              </div>
              {photos[1] && (
                <div className="relative col-span-2 mt-16 aspect-[3/4] overflow-hidden rounded-3xl bg-oat">
                  <Image
                    src={photos[1]}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 240px, 40vw"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {stats.length > 0 && (
        <section
          aria-label="Caterly in numbers"
          className="mx-auto w-full max-w-7xl px-5 sm:px-8"
        >
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-3xl border border-border bg-card p-6"
              >
                <dt className="text-sm text-muted-foreground">{s.label}</dt>
                <dd className="mt-1 font-heading text-4xl font-semibold text-terracotta">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section
        aria-labelledby="roles-heading"
        className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:py-28"
      >
        <Reveal>
          <h2
            id="roles-heading"
            className="max-w-2xl font-heading text-4xl leading-tight font-semibold text-balance"
          >
            Who does what on Caterly
          </h2>
        </Reveal>
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {roles.map((role, i) => (
            <li key={role.title}>
              <Reveal delay={i * 0.08} className="h-full">
                <div className="h-full rounded-3xl border border-border bg-card p-7">
                  <span className="grid size-12 place-items-center rounded-2xl bg-olive/12 text-olive">
                    <role.icon aria-hidden size={22} />
                  </span>
                  <h3 className="mt-5 font-heading text-2xl font-semibold">
                    {role.title}
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-muted-foreground">
                    {role.points.map((point) => (
                      <li key={point} className="flex gap-2.5 leading-7">
                        <span
                          aria-hidden
                          className="mt-2.5 size-1.5 shrink-0 rounded-full bg-terracotta"
                        />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8 lg:pb-28">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-oat/60 p-8 sm:p-10 md:flex-row md:items-center">
          <div>
            <h2 className="font-heading text-3xl font-semibold">
              Have an event coming up?
            </h2>
            <p className="mt-2 text-muted-foreground">
              Look through the packages, or ask us if you&apos;re not sure what
              fits.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/packages" className={buttonVariants({ size: "lg" })}>
              Browse packages
              <ArrowRight aria-hidden />
            </Link>
            <Link
              href="/contact"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
