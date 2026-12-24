import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Star, Users, UtensilsCrossed } from "lucide-react"
import { bdt, count } from "@/app/lib/format"
import type { PackageCard as PackageCardData } from "@/app/lib/types"
import { cn } from "@/lib/utils"

export function PackageCard({
  pkg,
  className,
}: {
  pkg: PackageCardData
  className?: string
}) {
  const rated = (pkg.rating?.count ?? 0) > 0
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm shadow-espresso/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-espresso/10",
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-oat">
        {pkg.image && (
          <Image
            src={pkg.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {pkg.category && (
            <span className="rounded-full bg-card/90 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur">
              {pkg.category.name.replace(/ Catering$/, "")}
            </span>
          )}
          {pkg.isFeatured && (
            <span className="rounded-full bg-honey px-3 py-1 text-xs font-bold text-ink">
              Featured
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="truncate font-semibold text-olive">
            {pkg.businessName}
          </span>
          {rated ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-muted-foreground">
              <Star aria-hidden size={15} className="fill-honey text-honey" />
              <span className="font-semibold text-foreground">
                {pkg.rating!.average.toFixed(1)}
              </span>
              <span>({pkg.rating!.count})</span>
            </span>
          ) : (
            <span className="shrink-0 text-xs text-muted-foreground">New</span>
          )}
        </div>

        <h3 className="mt-2 font-heading text-xl leading-snug font-semibold">
          {/* The link covers the whole card, so the card is one tab stop. */}
          <Link
            href={`/packages/${pkg._id}`}
            className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none after:focus-visible:ring-3 after:focus-visible:ring-ring/40"
          >
            {pkg.name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
          {pkg.description}
        </p>

        <ul className="mt-4 mb-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <li className="inline-flex items-center gap-1.5">
            <Users aria-hidden size={15} />
            Min {count(pkg.minGuests)} guests
          </li>
          {pkg.menuItemCount ? (
            <li className="inline-flex items-center gap-1.5">
              <UtensilsCrossed aria-hidden size={15} />
              {pkg.menuItemCount} dishes
            </li>
          ) : null}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border/70 pt-4">
          <p>
            <span className="font-heading text-2xl font-semibold text-terracotta">
              {bdt(pkg.pricePerPerson)}
            </span>
            <span className="ml-1 text-sm text-muted-foreground">
              per guest
            </span>
          </p>
          <span
            aria-hidden
            className="grid size-10 place-items-center rounded-full bg-terracotta/10 text-terracotta transition-colors group-hover:bg-terracotta group-hover:text-primary-foreground"
          >
            <ArrowUpRight size={18} />
          </span>
        </div>
      </div>
    </article>
  )
}
