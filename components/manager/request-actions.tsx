"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Check, X } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/app/lib/api"
import { bdt } from "@/app/lib/format"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

const textarea =
  "mt-2 block w-full resize-none rounded-xl border border-input bg-background px-4 py-3 text-sm placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none aria-invalid:border-destructive"

export function RequestActions({
  id,
  customerName,
  packageName,
  totalAmount,
}: {
  id: string
  customerName: string
  packageName: string
  totalAmount: number
}) {
  const router = useRouter()
  const [dialog, setDialog] = useState<"accept" | "decline" | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState("")
  const [reason, setReason] = useState("")
  const [reasonError, setReasonError] = useState("")

  async function send(action: "accept" | "decline") {
    const trimmed = reason.trim()
    if (action === "decline" && (trimmed.length < 5 || trimmed.length > 300)) {
      setReasonError(
        trimmed.length > 300
          ? "Keep the reason under 300 characters."
          : "Tell the customer why you are declining."
      )
      return
    }
    setBusy(true)
    try {
      const data = await api<{ message: string }>(
        `/api/manager/bookings/${id}/${action === "accept" ? "accept" : "reject"}`,
        {
          method: "PATCH",
          body:
            action === "accept"
              ? { note: note.trim() || undefined }
              : { reason: trimmed },
        }
      )
      toast.success(data.message)
      setDialog(null)
    } catch (error) {
      toast.error(errorMessage(error))
      // A 409 means the customer cancelled or it was already answered; show the new state.
      setDialog(null)
    } finally {
      setBusy(false)
      router.refresh()
    }
  }

  const who = (
    <span className="font-semibold text-foreground">{customerName}</span>
  )
  const what = (
    <span className="font-semibold text-foreground">{packageName}</span>
  )

  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="olive" onClick={() => setDialog("accept")}>
        <Check aria-hidden />
        Accept
      </Button>
      <Button
        size="sm"
        variant="destructive"
        onClick={() => setDialog("decline")}
      >
        <X aria-hidden />
        Decline
      </Button>

      <ConfirmDialog
        open={dialog === "accept"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Accept this booking?"
        description={
          <>
            {who}&apos;s booking for {what} will be confirmed at{" "}
            {bdt(totalAmount)}. They pay after the event is completed.
          </>
        }
        confirmLabel="Accept booking"
        cancelLabel="Not yet"
        busy={busy}
        onConfirm={() => send("accept")}
      >
        <label htmlFor={`accept-note-${id}`} className="text-sm font-semibold">
          Note for your records (optional)
        </label>
        <textarea
          id={`accept-note-${id}`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={300}
          rows={2}
          placeholder="Call the day before to confirm the guest count"
          className={textarea}
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "decline"}
        onOpenChange={(open) => {
          if (!open) {
            setDialog(null)
            setReasonError("")
          }
        }}
        title="Decline this request?"
        description={
          <>
            {who} will be told you can&apos;t cater {what}, along with your
            reason. This can&apos;t be undone.
          </>
        }
        confirmLabel="Decline request"
        cancelLabel="Go back"
        destructive
        busy={busy}
        onConfirm={() => send("decline")}
      >
        <label
          htmlFor={`decline-reason-${id}`}
          className="text-sm font-semibold"
        >
          Reason for the customer
        </label>
        <textarea
          id={`decline-reason-${id}`}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value)
            setReasonError("")
          }}
          maxLength={300}
          rows={3}
          placeholder="We are fully booked on that date"
          aria-invalid={!!reasonError || undefined}
          aria-describedby={
            reasonError ? `decline-reason-${id}-error` : undefined
          }
          className={textarea}
        />
        {reasonError && (
          <p
            id={`decline-reason-${id}-error`}
            role="alert"
            className="mt-1.5 text-xs text-destructive"
          >
            {reasonError}
          </p>
        )}
      </ConfirmDialog>
    </div>
  )
}
