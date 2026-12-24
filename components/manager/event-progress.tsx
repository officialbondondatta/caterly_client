"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { ChefHat, CircleCheck, Truck } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/app/lib/api"
import { bdt } from "@/app/lib/format"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

type Next = "Preparation" | "In Progress" | "Completed"

const STEPS: Record<
  Next,
  { button: string; title: string; text: string; icon: typeof ChefHat }
> = {
  Preparation: {
    button: "Start preparation",
    title: "Start preparing this event?",
    text: "The customer will see that the kitchen has started on their order.",
    icon: ChefHat,
  },
  "In Progress": {
    button: "Start serving",
    title: "Mark the event as in progress?",
    text: "Use this when the food is on its way or being served.",
    icon: Truck,
  },
  Completed: {
    button: "Mark completed",
    title: "Mark the event as completed?",
    text: "The customer will be asked to pay the full amount by card.",
    icon: CircleCheck,
  },
}

export function EventProgress({
  id,
  next,
  packageName,
  totalAmount,
  beforeEventDay,
}: {
  id: string
  next: Next
  packageName: string
  totalAmount: number
  // The API only accepts "Completed" on or after the event date.
  beforeEventDay: boolean
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const step = STEPS[next]
  const blocked = next === "Completed" && beforeEventDay

  async function advance() {
    setBusy(true)
    try {
      const data = await api<{ message: string }>(
        `/api/manager/events/${id}/progress`,
        { method: "PATCH", body: { status: next } }
      )
      toast.success(data.message)
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setOpen(false)
      setBusy(false)
      router.refresh()
    }
  }

  return (
    <div>
      <Button
        size="sm"
        variant={next === "Completed" ? "olive" : "default"}
        disabled={blocked}
        onClick={() => setOpen(true)}
      >
        <step.icon aria-hidden />
        {step.button}
      </Button>
      {blocked && (
        <p className="mt-1.5 text-xs text-muted-foreground">
          You can mark it completed on the event day.
        </p>
      )}
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={step.title}
        description={
          <>
            <span className="font-semibold text-foreground">{packageName}</span>
            . {step.text}
            {next === "Completed" && <> Amount due: {bdt(totalAmount)}.</>}
          </>
        }
        confirmLabel={step.button}
        cancelLabel="Not yet"
        busy={busy}
        onConfirm={advance}
      />
    </div>
  )
}
