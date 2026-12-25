import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  User,
  Users,
} from "lucide-react"
import { serverFetch } from "@/app/lib/api-server"
import { bdt, bookingRef, clock, count, eventDay, when } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { BookingDetail, BookingStatus } from "@/app/lib/types"
import { AdminCancelBooking } from "@/components/admin/admin-cancel-booking"
import { Detail, Row } from "@/components/bookings/detail-parts"
import { ProgressTracker } from "@/components/bookings/progress-tracker"
import { StatusBadge } from "@/components/bookings/status-badge"
import { PackageMenu } from "@/components/packages/package-menu"
import { TransactionBadge } from "@/components/payments/transactions-table"
import { Stars } from "@/components/reviews/review-parts"

export const metadata: Metadata = { title: "Booking details" }

const historyLabel: Record<BookingStatus, string> = {
  Pending: "Request sent by the customer",
  Confirmed: "Confirmed by the caterer",
  Preparation: "Preparation started",
  "In Progress": "Serving started",
  Completed: "Event completed",
  Rejected: "Declined by the caterer",
  Cancelled: "Cancelled by the customer",
}

// Same rule the API applies: paid bookings, or ones with a payment in progress, can't be cancelled.
const CANCELLABLE: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
]

export default async function AdminBookingPage({
  params,
}: PageProps<"/dashboard/admin/bookings/[id]">) {
  await requireRole("Admin")
  const { id } = await params
  const result = await serverFetch<{ booking: BookingDetail }>(
    `/api/bookings/${id}`,
    { auth: true }
  )
  if (!result.ok) {
    if (result.status === 400 || result.status === 404) notFound()
    throw new Error(`Booking request failed with status ${result.status}`)
  }
  const b = result.data.booking
  const caterer = b.manager
  const byAdmin = b.cancelledBy === "Admin"
  const canCancel =
    CANCELLABLE.includes(b.status) &&
    b.paymentStatus !== "Paid" &&
    b.paymentStatus !== "Pending"

  return (
    <>
      <Link
        href="/dashboard/admin/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden size={16} />
        All bookings
      </Link>

      <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-4">
          <Image
            src={b.packageSnapshot.image}
            alt=""
            width={72}
            height={72}
            className="size-16 shrink-0 rounded-2xl object-cover sm:size-18"
          />
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">
              Booking {bookingRef(b._id)} · sent {when(b.createdAt)}
            </p>
            <h1 className="font-heading text-2xl leading-tight font-semibold text-balance sm:text-4xl">
              {b.packageSnapshot.name}
            </h1>
            <p className="mt-1 text-olive">
              {b.customerName} · {b.eventType}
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
            <span className="font-semibold">The caterer declined it.</span>{" "}
            {b.rejectionReason
              ? `Their note: "${b.rejectionReason}"`
              : "They didn't leave a note."}
          </p>
        )}
        {b.status === "Cancelled" && (
          <p className="mt-6 rounded-2xl bg-muted p-4 text-sm">
            <span className="font-semibold">
              {byAdmin
                ? "Cancelled by an admin."
                : "Cancelled by the customer."}
            </span>{" "}
            {b.cancelReason
              ? `Reason: "${b.cancelReason}"`
              : "No reason given."}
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
              <Detail icon={MapPin} label="Address" value={b.location} />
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
              As it was when the customer booked.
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
                    {h.status === "Cancelled" && byAdmin
                      ? "Cancelled by an admin"
                      : historyLabel[h.status]}
                  </p>
                  <p className="text-sm text-muted-foreground">{when(h.at)}</p>
                  {h.note && (
                    <p className="mt-1 text-sm wrap-break-word">
                      &ldquo;{h.note}&rdquo;
                    </p>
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

            <h3 className="mt-6 text-sm font-semibold">Payments</h3>
            {b.payments.length ? (
              <ul className="mt-2 space-y-2">
                {b.payments.map((p) => (
                  <li
                    key={p._id}
                    className="rounded-2xl bg-muted/70 p-3 text-sm"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs font-semibold break-all">
                        {p.transactionId}
                      </span>
                      <TransactionBadge status={p.status} />
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      {bdt(p.amount)}
                      {p.method && ` · ${p.method}`} ·{" "}
                      {when(p.paidAt ?? p.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                {b.status === "Completed"
                  ? "No payment yet. The customer can pay now."
                  : "No payment yet. The customer pays after the event is completed."}
              </p>
            )}

            {canCancel && (
              <div className="mt-6 border-t border-border pt-5">
                <p className="mb-3 text-sm text-muted-foreground">
                  For bookings reported as fake, duplicate or abusive.
                </p>
                <AdminCancelBooking
                  bookingId={b._id}
                  customerName={b.customerName ?? "The customer"}
                  packageName={b.packageSnapshot.name}
                />
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
            <h2 className="font-heading text-xl font-semibold">Customer</h2>
            <dl className="mt-4 space-y-3">
              <Detail
                icon={User}
                label="Name"
                value={
                  <Link
                    href={`/dashboard/admin/customers/${b.customerId}`}
                    className="hover:underline"
                  >
                    {b.customerName}
                  </Link>
                }
              />
              {b.customerEmail && (
                <Detail icon={Mail} label="Email" value={b.customerEmail} />
              )}
              <Detail
                icon={Phone}
                label="Contact number"
                value={b.contactPhone}
              />
            </dl>
          </section>

          {caterer && (
            <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
              <h2 className="font-heading text-xl font-semibold">Caterer</h2>
              <p className="mt-3 font-semibold">
                <Link
                  href={`/dashboard/admin/managers/${b.managerId}`}
                  className="hover:underline"
                >
                  {caterer.businessName ?? caterer.name}
                </Link>
              </p>
              <p className="text-sm text-muted-foreground">
                Contact: {caterer.name}
              </p>
              {caterer.businessPhone && (
                <p className="mt-2 flex items-center gap-2 text-sm">
                  <Phone aria-hidden size={15} className="text-terracotta" />
                  {caterer.businessPhone}
                </p>
              )}
            </section>
          )}

          {b.review && (
            <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
              <h2 className="font-heading text-xl font-semibold">Review</h2>
              <Stars rating={b.review.rating} className="mt-3" />
              <p className="mt-2 text-sm leading-6 wrap-break-word">
                {b.review.comment}
              </p>
            </section>
          )}
        </aside>
      </div>
    </>
  )
}
