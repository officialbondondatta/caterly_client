import Link from "next/link"
import { CalendarCheck, CreditCard, Star, Users } from "lucide-react"
import { bdt, count } from "@/app/lib/format"
import type { Role } from "@/app/lib/roles"
import type { PackageDetail } from "@/app/lib/types"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function BookingCard({
  pkg,
  role,
}: {
  pkg: PackageDetail
  role: Role | null
}) {
  const bookHref = `/packages/${pkg._id}/book`
  const rated = (pkg.rating?.count ?? 0) > 0

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-lg shadow-espresso/5">
      <p>
        <span className="font-heading text-4xl font-semibold text-terracotta">
          {bdt(pkg.pricePerPerson)}
        </span>
        <span className="ml-1.5 text-muted-foreground">per guest</span>
      </p>
      {rated && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <Star aria-hidden size={15} className="fill-honey text-honey" />
          <span className="font-semibold text-foreground">
            {pkg.rating!.average.toFixed(1)}
          </span>
          from {pkg.rating!.count}{" "}
          {pkg.rating!.count === 1 ? "review" : "reviews"}
        </p>
      )}

      <dl className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="inline-flex items-center gap-2 text-muted-foreground">
            <Users aria-hidden size={16} />
            Minimum guests
          </dt>
          <dd className="font-semibold">{count(pkg.minGuests)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="inline-flex items-center gap-2 text-muted-foreground">
            <CalendarCheck aria-hidden size={16} />
            Lowest total
          </dt>
          <dd className="font-semibold">
            {bdt(pkg.minGuests * pkg.pricePerPerson)}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="inline-flex items-center gap-2 text-muted-foreground">
            <CreditCard aria-hidden size={16} />
            Payment
          </dt>
          <dd className="font-semibold">After the event</dd>
        </div>
      </dl>

      <div className="mt-6">
        {!pkg.isAvailable ? (
          <p className="rounded-2xl bg-secondary p-4 text-sm font-semibold text-muted-foreground">
            This package isn&apos;t taking bookings right now.
          </p>
        ) : role === null ? (
          <Link
            href={`/login?next=${encodeURIComponent(bookHref)}`}
            className={cn(buttonVariants({ size: "lg" }), "w-full")}
          >
            Log in to book
          </Link>
        ) : role === "Customer" ? (
          <Link
            href={bookHref}
            className={cn(buttonVariants({ size: "lg" }), "w-full")}
          >
            Book this package
          </Link>
        ) : (
          <p className="rounded-2xl bg-secondary p-4 text-sm font-semibold text-muted-foreground">
            Bookings are made from customer accounts.
          </p>
        )}
      </div>
      <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
        Nothing is charged when you book. The caterer confirms first, and you
        pay once the event is done.
      </p>
    </div>
  )
}
