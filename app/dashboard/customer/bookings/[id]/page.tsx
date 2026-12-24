import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  MessageSquareText,
  Phone,
  Star,
  Users,
} from "lucide-react"
import { serverFetch } from "@/app/lib/api-server"
import { bdt, bookingRef, clock, count, eventDay, when } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { BookingDetail } from "@/app/lib/types"
import { CancelBookingButton } from "@/components/bookings/cancel-booking-button"
import { PayButton } from "@/components/bookings/pay-button"
import { ProgressTracker } from "@/components/bookings/progress-tracker"
import { StatusBadge, bookingLabel } from "@/components/bookings/status-badge"
import { PaymentToast } from "@/components/payments/payment-toast"
import { PackageMenu } from "@/components/packages/package-menu"
import { ReviewForm } from "@/components/reviews/review-form"
import { Stars } from "@/components/reviews/review-parts"

export const metadata: Metadata = { title: "Booking details" }

const historyLabel: Record<string, string> = {
  Pending: "Request sent",
  Confirmed: "Confirmed by the caterer",
  Preparation: "Preparation started",
  "In Progress": "Serving started",
  Completed: "Event completed",
  Rejected: "Declined by the caterer",
  Cancelled: "Cancelled",
}

export default async function CustomerBookingPage({
  params,
  searchParams,
}: PageProps<"/dashboard/customer/bookings/[id]">) {
  await requireRole("Customer")
  const { id } = await params
  const { checkout } = await searchParams
  const result = await serverFetch<{ booking: BookingDetail }>(
    `/api/bookings/${id}`,
    { auth: true }
  )
  if (!result.ok) {
    if (result.status === 400 || result.status === 404) notFound()
    throw new Error(`Booking request failed with status ${result.status}`)
  }
  const b = result.data.booking
  const label = bookingLabel(b.status, b.paymentStatus)
  const paid = b.payments.find((p) => p.status === "Paid")
  const caterer = b.manager

  return (
    <>
      {checkout === "failed" && (
        <PaymentToast
          tone="error"
          message="Checkout couldn't be opened. Try again in a moment."
        />
      )}
      {checkout === "unavailable" && (
        <PaymentToast
          tone="info"
          message="This booking can't be paid right now. Its status may have changed."
        />
      )}
      <Link
        href="/dashboard/customer/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden size={16} />
        My bookings
      </Link>

      <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-4">
          <Image
            src={b.packageSnapshot.image}
            alt=""
            width={72}
            height={72}
            className="size-18 shrink-0 rounded-2xl object-cover"
          />
          <div>
            <p className="text-sm text-muted-foreground">
              Booking {bookingRef(b._id)} · sent {when(b.createdAt)}
            </p>
            <h1 className="font-heading text-3xl leading-tight font-semibold sm:text-4xl">
              {b.packageSnapshot.name}
            </h1>
            <p className="mt-1 text-olive">
              <Link
                href={`/packages/${b.packageId}`}
                className="hover:underline"
              >
                {b.packageSnapshot.businessName}
              </Link>{" "}
              · {b.eventType}
            </p>
          </div>
        </div>
        <StatusBadge
          status={b.status}
          paymentStatus={b.paymentStatus}
          className="self-start text-sm"
        />
      </header>

      <section
        aria-label="Progress"
        className="mt-8 rounded-3xl border border-border bg-card p-5 sm:p-7"
      >
        <ProgressTracker booking={b} />
        {b.status === "Rejected" && (
          <p className="mt-6 rounded-2xl bg-destructive/8 p-4 text-sm">
            <span className="font-semibold">
              The caterer declined this request.
            </span>{" "}
            {b.rejectionReason
              ? `Their note: "${b.rejectionReason}"`
              : "They didn't leave a note."}
          </p>
        )}
        {b.status === "Cancelled" && (
          <p className="mt-6 rounded-2xl bg-muted p-4 text-sm">
            <span className="font-semibold">You cancelled this booking.</span>{" "}
            {b.cancelReason ? `Reason: "${b.cancelReason}"` : ""}
          </p>
        )}
        {b.status === "Pending" && (
          <p className="mt-6 text-sm text-muted-foreground">
            Waiting for {b.packageSnapshot.businessName} to confirm. You can
            cancel until they do.
          </p>
        )}
      </section>

      <div className="mt-6 grid gap-6 *:min-w-0 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
            <h2 className="font-heading text-xl font-semibold">Event</h2>
            <dl className="mt-5 grid gap-x-6 gap-y-4 *:min-w-0 sm:grid-cols-2">
              <Detail
                icon={CalendarDays}
                label="Date"
                value={eventDay(b.eventDate)}
              />
              <Detail
                icon={Clock}
                label="Serving time"
                value={clock(b.eventTime)}
              />
              <Detail icon={Users} label="Guests" value={count(b.guestCount)} />
              <Detail
                icon={Phone}
                label="Your contact number"
                value={b.contactPhone}
              />
              <div className="sm:col-span-2">
                <Detail icon={MapPin} label="Address" value={b.location} />
              </div>
              {b.specialRequests && (
                <div className="sm:col-span-2">
                  <Detail
                    icon={MessageSquareText}
                    label="Special requests"
                    value={b.specialRequests}
                  />
                </div>
              )}
            </dl>
          </section>

          <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
            <h2 className="font-heading text-xl font-semibold">Menu</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              As it was when you booked.
            </p>
            <PackageMenu items={b.packageSnapshot.menuItems} />
          </section>

          <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
            <h2 className="font-heading text-xl font-semibold">History</h2>
            <ol className="mt-5 space-y-4 border-l-2 border-border pl-5">
              {[...b.statusHistory].reverse().map((h, i) => (
                <li key={`${h.status}-${h.at}-${i}`} className="relative">
                  <span
                    aria-hidden
                    className="absolute top-1.5 left-[-1.6rem] size-2.5 rounded-full bg-terracotta"
                  />
                  <p className="font-semibold">
                    {historyLabel[h.status] ?? h.status}
                  </p>
                  <p className="text-sm text-muted-foreground">{when(h.at)}</p>
                  {h.note && (
                    <p className="mt-1 text-sm">&ldquo;{h.note}&rdquo;</p>
                  )}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="order-first space-y-6 xl:sticky xl:top-24 xl:order-0 xl:self-start">
          <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
            <h2 className="font-heading text-xl font-semibold">Price</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <Row label="Price per guest" value={bdt(b.pricePerPerson)} />
              <Row label="Guests" value={count(b.guestCount)} />
              <div className="flex items-end justify-between gap-4 border-t border-dashed border-border pt-3">
                <dt className="font-semibold">Total</dt>
                <dd className="font-heading text-2xl font-semibold text-terracotta">
                  {bdt(b.totalAmount)}
                </dd>
              </div>
            </dl>

            {paid ? (
              <dl className="mt-5 space-y-2 rounded-2xl bg-olive/10 p-4 text-sm">
                <Row
                  label="Paid"
                  value={paid.paidAt ? when(paid.paidAt) : "Yes"}
                />
                {paid.method && <Row label="Method" value={paid.method} />}
                <Row
                  label="Transaction"
                  value={
                    <span className="font-mono text-xs">
                      {paid.transactionId}
                    </span>
                  }
                />
              </dl>
            ) : label === "Paid" ? (
              <p className="mt-5 rounded-2xl bg-olive/10 p-4 text-sm">
                Paid in full.
              </p>
            ) : label === "Awaiting payment" ? (
              <div className="mt-5 space-y-3">
                <p className="text-sm text-muted-foreground">
                  The event is done. Pay the full amount by card to close the
                  booking.
                </p>
                <PayButton bookingId={b._id} amount={b.totalAmount} />
              </div>
            ) : b.status === "Rejected" || b.status === "Cancelled" ? (
              <p className="mt-5 text-sm text-muted-foreground">
                Nothing was charged.
              </p>
            ) : (
              <p className="mt-5 text-sm text-muted-foreground">
                Nothing to pay yet. You pay by card once the caterer marks the
                event completed.
              </p>
            )}

            {b.status === "Pending" && (
              <div className="mt-5 border-t border-border pt-5">
                <CancelBookingButton
                  bookingId={b._id}
                  packageName={b.packageSnapshot.name}
                  size="default"
                />
              </div>
            )}
          </section>

          {b.review && (
            <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
              <h2 className="font-heading text-xl font-semibold">
                Your review
              </h2>
              <Stars rating={b.review.rating} className="mt-3" />
              <p className="mt-2 text-sm leading-6 wrap-break-word">
                {b.review.comment}
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                Posted {eventDay(b.review.createdAt)}. It shows on the{" "}
                <Link
                  href={`/packages/${b.packageId}`}
                  className="font-semibold text-terracotta hover:underline"
                >
                  package page
                </Link>
                .
              </p>
            </section>
          )}
          {!b.review && label === "Paid" && (
            <section
              id="review"
              className="scroll-mt-24 rounded-3xl border border-honey/40 bg-honey/10 p-5 sm:p-6"
            >
              <h2 className="inline-flex items-center gap-2 font-heading text-xl font-semibold">
                <Star aria-hidden size={18} className="text-honey" />
                How was the food?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Rate this event and leave a short review. It will show on the
                package page for other customers.
              </p>
              <ReviewForm bookingId={b._id} />
            </section>
          )}

          {caterer && (
            <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
              <h2 className="font-heading text-xl font-semibold">Caterer</h2>
              <p className="mt-3 font-semibold">
                {caterer.businessName ?? caterer.name}
              </p>
              <p className="text-sm text-muted-foreground">
                Contact: {caterer.name}
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {caterer.businessPhone && (
                  <li className="flex items-center gap-2">
                    <Phone aria-hidden size={15} className="text-terracotta" />
                    <a
                      href={`tel:${caterer.businessPhone.replace(/\s/g, "")}`}
                      className="hover:underline"
                    >
                      {caterer.businessPhone}
                    </a>
                  </li>
                )}
                {caterer.businessAddress && (
                  <li className="flex items-start gap-2">
                    <MapPin
                      aria-hidden
                      size={15}
                      className="mt-0.5 shrink-0 text-terracotta"
                    />
                    {caterer.businessAddress}
                  </li>
                )}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </>
  )
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Phone
  label: string
  value: string
}) {
  return (
    <div className="flex gap-3">
      <Icon aria-hidden size={18} className="mt-0.5 shrink-0 text-terracotta" />
      <div className="min-w-0">
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="font-semibold wrap-break-word">{value}</dd>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  )
}
