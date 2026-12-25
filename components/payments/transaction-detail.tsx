import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, CalendarDays, MapPin, Users } from "lucide-react"
import { bdt, bookingRef, count, eventDay, when } from "@/app/lib/format"
import type { TransactionDetail } from "@/app/lib/types"
import { Detail, Row } from "@/components/bookings/detail-parts"
import { StatusBadge } from "@/components/bookings/status-badge"
import { TransactionBadge } from "./transactions-table"

const statusNote: Record<TransactionDetail["status"], string> = {
  Paid: "Stripe confirmed the payment and the booking is marked Paid.",
  Pending: "Stripe has not confirmed this payment yet.",
  Failed: "The payment did not go through. Nothing was applied to the booking.",
  Refunded: "The money was returned to the customer's card.",
}

// One transaction, for the caterer and admin payment pages.
export function TransactionDetailView({
  payment: p,
  back,
  bookingHref,
  showCaterer,
}: {
  payment: TransactionDetail
  back: { href: string; label: string }
  bookingHref?: string
  showCaterer: boolean
}) {
  const b = p.booking
  return (
    <>
      <Link
        href={back.href}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden size={16} />
        {back.label}
      </Link>

      <header className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">Transaction</p>
          <h1 className="font-mono text-xl font-semibold break-all sm:text-2xl">
            {p.transactionId}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {when(p.paidAt ?? p.createdAt)}
          </p>
        </div>
        <div className="self-start">
          <TransactionBadge status={p.status} />
        </div>
      </header>

      <div className="mt-8 grid gap-6 *:min-w-0 lg:grid-cols-2">
        <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
          <h2 className="font-heading text-xl font-semibold">Payment</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {statusNote[p.status]}
          </p>
          <dl className="mt-5 space-y-2.5 text-sm">
            <Row label="Amount" value={bdt(p.amount)} />
            <Row label="Currency" value={p.currency} />
            <Row label="Method" value={p.method ?? "Card"} />
            <Row label="Status" value={p.status} />
            {p.paidAt && <Row label="Paid" value={when(p.paidAt)} />}
            {p.refundedAt && (
              <Row label="Refunded" value={when(p.refundedAt)} />
            )}
            <Row label="Recorded" value={when(p.createdAt)} />
            {p.stripePaymentIntentId && (
              <Row
                label="Stripe reference"
                value={
                  <span className="font-mono text-xs">
                    {p.stripePaymentIntentId}
                  </span>
                }
              />
            )}
          </dl>
          {p.failureReason && (
            <p className="mt-5 rounded-2xl bg-muted p-4 text-sm">
              <span className="font-semibold">Note: </span>
              {p.failureReason}
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
          <h2 className="font-heading text-xl font-semibold">People</h2>
          <dl className="mt-5 space-y-2.5 text-sm">
            <Row label="Customer" value={p.customerName} />
            {p.customerEmail && (
              <Row label="Customer email" value={<>{p.customerEmail}</>} />
            )}
            {showCaterer && p.manager && (
              <>
                <Row
                  label="Caterer"
                  value={
                    <Link
                      href={`/dashboard/admin/managers/${p.managerId}`}
                      className="hover:underline"
                    >
                      {p.manager.businessName ?? p.manager.name}
                    </Link>
                  }
                />
                {p.manager.email && (
                  <Row label="Caterer email" value={p.manager.email} />
                )}
              </>
            )}
          </dl>
        </section>

        {b && (
          <section className="rounded-3xl border border-border bg-card p-5 sm:p-7 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-xl font-semibold">Booking</h2>
              <StatusBadge status={b.status} paymentStatus={b.paymentStatus} />
            </div>
            <div className="mt-5 flex gap-4">
              <Image
                src={b.packageSnapshot.image}
                alt=""
                width={64}
                height={64}
                className="size-16 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0">
                <p className="font-semibold">{b.packageSnapshot.name}</p>
                <p className="text-sm text-muted-foreground">
                  {b.eventType} · {bookingRef(b._id)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {bdt(b.pricePerPerson)} × {count(b.guestCount)} guests ={" "}
                  <span className="font-semibold text-foreground">
                    {bdt(b.totalAmount)}
                  </span>
                </p>
              </div>
            </div>
            <dl className="mt-5 grid gap-x-6 gap-y-4 *:min-w-0 sm:grid-cols-3">
              <Detail
                icon={CalendarDays}
                label="Event date"
                value={eventDay(b.eventDate)}
              />
              <Detail icon={Users} label="Guests" value={count(b.guestCount)} />
              <Detail icon={MapPin} label="Address" value={b.location} />
            </dl>
            {bookingHref && (
              <Link
                href={bookingHref}
                className="mt-5 inline-block text-sm font-bold text-terracotta underline-offset-4 hover:underline"
              >
                Open the booking
              </Link>
            )}
          </section>
        )}
      </div>
    </>
  )
}
