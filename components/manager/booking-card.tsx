import Image from "next/image"
import {
  CalendarDays,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Users,
} from "lucide-react"
import { bdt, bookingRef, clock, count, eventDay } from "@/app/lib/format"
import type { BookingStatus, PaymentStatus } from "@/app/lib/types"
import { StatusBadge } from "@/components/bookings/status-badge"
import { cn } from "@/lib/utils"

type CardBooking = {
  _id: string
  customerName: string
  customerEmail: string
  contactPhone: string
  packageSnapshot: { name: string; image: string }
  eventType: string
  eventDate: string
  eventTime: string
  location: string
  guestCount: number
  specialRequests?: string
  totalAmount: number
  status: BookingStatus
  paymentStatus: PaymentStatus
}

// One booking as the caterer sees it: who, what, when, where, and how much.
export function ManagerBookingCard({
  booking: b,
  meta,
  children,
}: {
  booking: CardBooking
  meta?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <article className="rounded-3xl border border-border bg-card p-5 sm:p-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
        <Image
          src={b.packageSnapshot.image}
          alt=""
          width={64}
          height={64}
          className="hidden size-16 shrink-0 rounded-2xl object-cover sm:row-span-2 sm:block"
        />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="font-heading text-xl font-semibold">
            {b.customerName}
          </h2>
          <StatusBadge status={b.status} paymentStatus={b.paymentStatus} />
        </div>
        <p className="text-right font-heading text-xl font-semibold text-terracotta tabular-nums">
          {bdt(b.totalAmount)}
        </p>
        <p className="col-span-2 mt-1 text-sm text-muted-foreground sm:col-span-1 sm:col-start-2">
          {b.packageSnapshot.name} · {b.eventType} · {bookingRef(b._id)}
          {meta && <> · {meta}</>}
        </p>
      </div>

      <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm *:min-w-0 sm:grid-cols-2">
        <Detail icon={CalendarDays} label="When">
          {eventDay(b.eventDate)} at {clock(b.eventTime)}
        </Detail>
        <Detail icon={Users} label="Guests">
          {count(b.guestCount)} guests
        </Detail>
        <Detail icon={MapPin} label="Where" className="sm:col-span-2">
          {b.location}
        </Detail>
        <Detail icon={Phone} label="Phone">
          <a
            href={`tel:${b.contactPhone.replace(/\s/g, "")}`}
            className="hover:underline"
          >
            {b.contactPhone}
          </a>
        </Detail>
        <Detail icon={Mail} label="Email">
          <a
            href={`mailto:${b.customerEmail}`}
            className="break-all hover:underline"
          >
            {b.customerEmail}
          </a>
        </Detail>
      </dl>

      {b.specialRequests && (
        <div className="mt-4 flex gap-3 rounded-2xl bg-secondary/70 p-3 text-sm">
          <MessageSquareText
            aria-hidden
            size={16}
            className="mt-0.5 shrink-0 text-terracotta"
          />
          <p className="wrap-break-word">
            <span className="sr-only">Special requests: </span>
            {b.specialRequests}
          </p>
        </div>
      )}

      {children && (
        <div className="mt-5 border-t border-border pt-4">{children}</div>
      )}
    </article>
  )
}

function Detail({
  icon: Icon,
  label,
  className,
  children,
}: {
  icon: typeof Phone
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      <Icon aria-hidden size={16} className="mt-0.5 shrink-0 text-terracotta" />
      <dt className="sr-only">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  )
}
