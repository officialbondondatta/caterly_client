import type { BookingStatus, PaymentStatus } from "@/app/lib/types"
import { cn } from "@/lib/utils"

const styles: Record<BookingStatus | "Awaiting payment" | "Paid", string> = {
  Pending: "bg-honey/20 text-espresso dark:text-honey",
  Confirmed: "bg-olive/15 text-olive",
  Preparation: "bg-olive/15 text-olive",
  "In Progress": "bg-terracotta/12 text-terracotta-deep",
  Completed: "bg-muted text-foreground",
  "Awaiting payment": "bg-terracotta text-primary-foreground",
  Paid: "bg-olive text-white dark:text-espresso",
  Rejected: "bg-destructive/10 text-destructive",
  Cancelled: "bg-muted text-muted-foreground",
}

// A completed booking that isn't paid yet is shown as "Awaiting payment".
export function bookingLabel(
  status: BookingStatus,
  paymentStatus?: PaymentStatus
) {
  if (status !== "Completed" || !paymentStatus) return status
  return paymentStatus === "Paid" ? "Paid" : "Awaiting payment"
}

export function StatusBadge({
  status,
  paymentStatus,
  className,
}: {
  status: BookingStatus
  paymentStatus?: PaymentStatus
  className?: string
}) {
  const label = bookingLabel(status, paymentStatus)
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap",
        styles[label],
        className
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}
