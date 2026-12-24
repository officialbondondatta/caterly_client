import { bdt, count, eventDay } from "@/app/lib/format"
import type { AdminBookingRow } from "@/app/lib/types"
import { StatusBadge } from "@/components/bookings/status-badge"

// Customer pages show who catered; caterer pages show who booked.
export function BookingRows({
  bookings,
  show,
}: {
  bookings: AdminBookingRow[]
  show: "customer" | "caterer"
}) {
  return (
    <ul className="divide-y divide-border">
      {bookings.map((b) => (
        <li
          key={b._id}
          className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-4"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">
              {b.packageSnapshot.name}
              <span className="font-normal text-muted-foreground">
                {" "}
                ·{" "}
                {show === "customer"
                  ? b.customerName
                  : b.packageSnapshot.businessName}
              </span>
            </p>
            <p className="truncate text-sm text-muted-foreground">
              {b.eventType && `${b.eventType} on `}
              {eventDay(b.eventDate)} · {count(b.guestCount)} guests
            </p>
          </div>
          <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
            <StatusBadge status={b.status} paymentStatus={b.paymentStatus} />
            <p className="text-sm font-semibold tabular-nums">
              {bdt(b.totalAmount)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}
