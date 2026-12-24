import { Check, X } from "lucide-react"
import { when } from "@/app/lib/format"
import type { BookingDetail, BookingStatus } from "@/app/lib/types"
import { cn } from "@/lib/utils"

const FLOW: { key: BookingStatus | "Paid"; label: string }[] = [
  { key: "Pending", label: "Requested" },
  { key: "Confirmed", label: "Confirmed" },
  { key: "Preparation", label: "Preparing" },
  { key: "In Progress", label: "Serving" },
  { key: "Completed", label: "Completed" },
  { key: "Paid", label: "Paid" },
]

type Step = {
  label: string
  at?: string
  state: "done" | "current" | "todo" | "stopped"
}

// Builds the steps from the booking's history. A rejected or cancelled booking ends at that step.
function steps(b: BookingDetail): Step[] {
  const reached = new Map(b.statusHistory.map((h) => [h.status, h.at]))
  if (b.paymentStatus === "Paid" && b.paidAt)
    reached.set("Paid" as BookingStatus, b.paidAt)

  if (b.status === "Rejected" || b.status === "Cancelled") {
    const done = FLOW.filter((s) =>
      reached.has(s.key as BookingStatus)
    ).map<Step>((s) => ({
      label: s.label,
      at: reached.get(s.key as BookingStatus),
      state: "done",
    }))
    return [
      ...done,
      { label: b.status, at: reached.get(b.status), state: "stopped" },
    ]
  }

  const doneCount = FLOW.filter((s) =>
    reached.has(s.key as BookingStatus)
  ).length
  return FLOW.map((s, i) => ({
    label: s.label,
    at: reached.get(s.key as BookingStatus),
    state: i < doneCount ? "done" : i === doneCount ? "current" : "todo",
  }))
}

export function ProgressTracker({ booking }: { booking: BookingDetail }) {
  const list = steps(booking)
  return (
    <ol className="grid gap-4 sm:flex sm:gap-0">
      {list.map((step, i) => (
        <li
          key={step.label}
          className="relative flex gap-3 sm:flex-1 sm:flex-col sm:items-center sm:text-center"
        >
          {i < list.length - 1 && (
            <span
              aria-hidden
              className={cn(
                "absolute top-9 left-4 h-[calc(100%-1.25rem)] w-0.5 sm:top-4 sm:left-[calc(50%+1.25rem)] sm:h-0.5 sm:w-[calc(100%-2.5rem)]",
                step.state === "done" ? "bg-olive" : "bg-border"
              )}
            />
          )}
          <span
            className={cn(
              "relative grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-bold",
              step.state === "done" &&
                "border-olive bg-olive text-white dark:text-espresso",
              step.state === "current" &&
                "border-terracotta bg-card text-terracotta",
              step.state === "todo" &&
                "border-border bg-card text-muted-foreground",
              step.state === "stopped" &&
                "border-destructive bg-destructive text-white dark:text-espresso"
            )}
          >
            {step.state === "done" ? (
              <Check aria-hidden size={15} strokeWidth={3} />
            ) : step.state === "stopped" ? (
              <X aria-hidden size={15} strokeWidth={3} />
            ) : (
              i + 1
            )}
          </span>
          <div className="pt-1 sm:pt-2">
            <p
              className={cn(
                "text-sm font-semibold",
                step.state === "todo" && "text-muted-foreground",
                step.state === "stopped" && "text-destructive"
              )}
            >
              {step.label}
              <span className="sr-only">
                {step.state === "done"
                  ? ", done"
                  : step.state === "current"
                    ? ", next step"
                    : step.state === "stopped"
                      ? ""
                      : ", not yet"}
              </span>
            </p>
            {step.at && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {when(step.at)}
              </p>
            )}
            {step.state === "current" && (
              <p className="mt-0.5 text-xs font-semibold text-terracotta">
                Next
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
