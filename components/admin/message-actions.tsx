"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Check, ChefHat, RotateCcw } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/app/lib/api"
import type { MessageStatus } from "@/app/lib/contact-messages"
import { updateMessageStatus } from "@/app/dashboard/admin/messages/actions"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

export function MessageActions({
  id,
  status,
  caterer,
}: {
  id: string
  status: MessageStatus
  // Set when the message can be turned into a caterer account.
  caterer?: { userId: string; name: string; email: string }
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)
  const [promoting, setPromoting] = useState(false)

  function setStatus(next: MessageStatus) {
    startTransition(async () => {
      const result = await updateMessageStatus(id, next)
      if (result.ok) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  async function makeCaterer() {
    if (!caterer) return
    setPromoting(true)
    try {
      const data = await api<{ message: string }>(
        `/api/admin/users/${caterer.userId}/role`,
        { method: "PATCH", body: { role: "Catering Manager" } }
      )
      toast.success(data.message)
      setOpen(false)
      await updateMessageStatus(id, "handled")
      router.refresh()
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setPromoting(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {caterer && (
        <Button size="sm" onClick={() => setOpen(true)}>
          <ChefHat aria-hidden />
          Make caterer
        </Button>
      )}
      {status === "new" ? (
        <Button
          variant="secondary"
          size="sm"
          disabled={pending}
          onClick={() => setStatus("handled")}
        >
          <Check aria-hidden />
          {pending ? "Saving…" : "Mark handled"}
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          disabled={pending}
          onClick={() => setStatus("new")}
        >
          <RotateCcw aria-hidden />
          {pending ? "Saving…" : "Mark as new"}
        </Button>
      )}
      {caterer && (
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          title="Make this account a caterer?"
          description={
            <>
              <span className="font-semibold text-foreground">
                {caterer.name}
              </span>{" "}
              ({caterer.email}) will get the catering manager dashboard and can
              list packages. They get a notification, and this message is marked
              handled.
            </>
          }
          confirmLabel="Make caterer"
          cancelLabel="Not now"
          busy={promoting}
          onConfirm={makeCaterer}
        />
      )}
    </div>
  )
}
