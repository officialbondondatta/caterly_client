import type { Metadata } from "next"
import Link from "next/link"
import { forbidden } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { loadPackage } from "@/app/lib/packages"
import { requireUser } from "@/app/lib/session"
import type { EventType } from "@/app/lib/types"
import { buttonVariants } from "@/components/ui/button"
import { BookingForm } from "@/components/booking/booking-form"

export const metadata: Metadata = { title: "Book a package" }

const eventTypeFor: Record<string, EventType> = {
  "wedding-catering": "Wedding",
  "birthday-party-catering": "Birthday",
  "corporate-catering": "Corporate",
  "family-gathering-catering": "Family Gathering",
  "outdoor-event-catering": "Outdoor Event",
}

// Calendar dates in Dhaka, as YYYY-MM-DD for the date input.
function dhakaDate(daysFromToday: number) {
  const date = new Date(Date.now() + daysFromToday * 24 * 60 * 60 * 1000)
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(
    date
  )
}

export default async function BookPage({
  params,
}: PageProps<"/packages/[id]/book">) {
  const { id } = await params
  const user = await requireUser(`/packages/${id}/book`)
  if (user.role !== "Customer") forbidden()
  const pkg = await loadPackage(id)

  return (
    <div className="bg-linear-to-b from-oat/60 via-background to-background">
      <div className="mx-auto w-full max-w-6xl px-5 pt-8 pb-20 sm:px-8 lg:pb-28">
        <Link
          href={`/packages/${pkg._id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft aria-hidden size={16} />
          Back to package
        </Link>
        <header className="mt-6 max-w-2xl">
          <p className="text-sm font-bold tracking-[0.18em] text-terracotta uppercase">
            Booking request
          </p>
          <h1 className="mt-3 font-heading text-4xl leading-tight font-semibold text-balance sm:text-5xl">
            Book {pkg.name}
          </h1>
          <p className="mt-4 text-lg leading-8 text-pretty text-muted-foreground">
            Tell the caterer when and where. They&apos;ll confirm or decline,
            usually within a day.
          </p>
        </header>

        <div className="mt-10">
          {pkg.isAvailable ? (
            <BookingForm
              pkg={{
                _id: pkg._id,
                name: pkg.name,
                image: pkg.image,
                businessName:
                  pkg.manager?.businessName ??
                  pkg.manager?.name ??
                  "The caterer",
                pricePerPerson: pkg.pricePerPerson,
                minGuests: pkg.minGuests,
              }}
              defaultEventType={
                pkg.category ? eventTypeFor[pkg.category.slug] : undefined
              }
              defaultPhone={
                typeof user.phone === "string" ? user.phone : undefined
              }
              dates={{ min: dhakaDate(2), max: dhakaDate(365) }}
            />
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-card/50 p-10 text-center">
              <p className="font-heading text-2xl font-semibold">
                This package isn&apos;t taking bookings right now
              </p>
              <p className="mt-2 text-muted-foreground">
                The caterer has paused it. Have a look at similar packages.
              </p>
              <Link
                href="/packages"
                className={buttonVariants({
                  variant: "outline",
                  className: "mt-6",
                })}
              >
                Browse packages
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
