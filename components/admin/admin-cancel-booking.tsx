"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { api, errorMessage } from "@/app/lib/api"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

const MIN = 10

export function AdminCancelBooking({
  bookingId,
  customerName,
  packageName,
}: {
  bookingId: string
  customerName: string
  packageName: string
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")

  async function cancel() {
    if (reason.trim().length < MIN) {
      setError(`Give a reason of at least ${MIN} characters.`)
      return
    }
    setBusy(true)
    try {
      const data = await api<{ message: string }>(
        `/api/admin/bookings/${bookingId}/cancel`,
        { method: "PATCH", body: { reason: reason.trim() } }
      )
      toast.success(data.message)
      setOpen(false)
    } catch (err) {
      toast.error(errorMessage(err))
      setOpen(false)
    } finally {
      setBusy(false)
      // Refresh either way: a failed cancel usually means the status just changed.
      router.refresh()
    }
  }

  return (
    <>
      <Button
        variant="destructive"
        className="w-full"
        onClick={() => {
          setError("")
          setOpen(true)
        }}
      >
        Cancel booking
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Cancel this booking?"
        description={
          <>
            {customerName}&apos;s booking for{" "}
            <span className="font-semibold text-foreground">{packageName}</span>{" "}
            will be cancelled. The customer and the caterer both get your
            reason. This can&apos;t be undone.
          </>
        }
        confirmLabel="Cancel booking"
        destructive
        busy={busy}
        onConfirm={cancel}
      >
        <label
          htmlFor={`admin-cancel-${bookingId}`}
          className="text-sm font-semibold"
        >
          Reason
        </label>
        <textarea
          id={`admin-cancel-${bookingId}`}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value)
            if (error) setError("")
          }}
          maxLength={300}
          rows={3}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error ? `admin-cancel-${bookingId}-error` : undefined
          }
          placeholder="Reported by the caterer as a duplicate request"
          className="mt-2 block w-full resize-none rounded-xl border border-input bg-background px-4 py-3 text-sm placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none aria-invalid:border-destructive"
        />
        {error && (
          <p
            id={`admin-cancel-${bookingId}-error`}
            role="alert"
            className="mt-2 text-sm text-destructive"
          >
            {error}
          </p>
        )}
      </ConfirmDialog>
    </>
  )
}
