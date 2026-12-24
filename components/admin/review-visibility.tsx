"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/app/lib/api"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

export function ReviewVisibility({
  id,
  customerName,
  isVisible,
}: {
  id: string
  customerName: string
  isVisible: boolean
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  async function save(next: boolean) {
    setBusy(true)
    try {
      const data = await api<{ message: string }>(
        `/api/reviews/${id}/visibility`,
        { method: "PATCH", body: { isVisible: next } }
      )
      toast.success(data.message)
      setOpen(false)
      router.refresh()
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  if (!isVisible) {
    return (
      <Button
        variant="secondary"
        size="sm"
        disabled={busy}
        onClick={() => save(true)}
      >
        <Eye aria-hidden />
        {busy ? "Showing…" : "Show again"}
      </Button>
    )
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <EyeOff aria-hidden />
        Hide
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Hide this review?"
        description={
          <>
            The review by{" "}
            <span className="font-semibold text-foreground">
              {customerName}
            </span>{" "}
            will no longer show on the package page or the home page, and the
            package rating is recalculated without it. You can show it again
            later.
          </>
        }
        confirmLabel="Hide review"
        cancelLabel="Keep it"
        busy={busy}
        onConfirm={() => save(false)}
      />
    </>
  )
}
