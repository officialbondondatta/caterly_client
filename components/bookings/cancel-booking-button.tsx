"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { api, errorMessage } from "@/app/lib/api"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

export function CancelBookingButton({
  bookingId,
  packageName,
  size = "sm",
}: {
  bookingId: string
  packageName: string
  size?: "sm" | "default"
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [reason, setReason] = useState("")

  async function cancel() {
    setBusy(true)
    try {
      const data = await api<{ message: string }>(
        `/api/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          body: { reason: reason.trim() || undefined },
        }
      )
      toast.success(data.message)
      setOpen(false)
      router.refresh()
    } catch (error) {
      toast.error(errorMessage(error))
      // The caterer may have just accepted it; show the new status either way.
      router.refresh()
      setOpen(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Button variant="destructive" size={size} onClick={() => setOpen(true)}>
        Cancel booking
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Cancel this booking?"
        description={
          <>
            Your request for{" "}
            <span className="font-semibold text-foreground">{packageName}</span>{" "}
            will be withdrawn and the caterer will be told. This can&apos;t be
            undone.
          </>
        }
        confirmLabel="Cancel booking"
        destructive
        busy={busy}
        onConfirm={cancel}
      >
        <label
          htmlFor={`cancel-reason-${bookingId}`}
          className="text-sm font-semibold"
        >
          Reason (optional)
        </label>
        <textarea
          id={`cancel-reason-${bookingId}`}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={300}
          rows={3}
          placeholder="Date changed, found another caterer..."
          className="mt-2 block w-full resize-none rounded-xl border border-input bg-background px-4 py-3 text-sm placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none"
        />
      </ConfirmDialog>
    </>
  )
}
