"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Eye, Pause, Pencil, Play, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/app/lib/api"
import { Button, buttonVariants } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

export function PackageActions({
  id,
  name,
  isAvailable,
  isVisible,
}: {
  id: string
  name: string
  isAvailable: boolean
  isVisible: boolean
}) {
  const router = useRouter()
  const [dialog, setDialog] = useState<"pause" | "remove" | null>(null)
  const [busy, setBusy] = useState(false)

  async function run(action: "pause" | "resume" | "remove") {
    setBusy(true)
    try {
      const data = await api<{ message: string }>(
        action === "remove"
          ? `/api/manager/packages/${id}`
          : `/api/manager/packages/${id}/availability`,
        action === "remove"
          ? { method: "DELETE" }
          : { method: "PATCH", body: { isAvailable: action === "resume" } }
      )
      toast.success(data.message)
      setDialog(null)
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setBusy(false)
      router.refresh()
    }
  }

  const strong = <span className="font-semibold text-foreground">{name}</span>

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`/dashboard/manager/packages/${id}/edit`}
        className={buttonVariants({ variant: "secondary", size: "sm" })}
      >
        <Pencil aria-hidden />
        Edit
      </Link>
      {isVisible && (
        <Link
          href={`/packages/${id}`}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <Eye aria-hidden />
          View
        </Link>
      )}
      {isAvailable ? (
        <Button variant="ghost" size="sm" onClick={() => setDialog("pause")}>
          <Pause aria-hidden />
          Pause
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={() => run("resume")}
        >
          <Play aria-hidden />
          {busy ? "Opening…" : "Resume"}
        </Button>
      )}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setDialog("remove")}
        className="text-destructive hover:bg-destructive/10"
      >
        <Trash2 aria-hidden />
        Remove
      </Button>

      <ConfirmDialog
        open={dialog === "pause"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Pause this package?"
        description={
          <>
            {strong} will stop taking new bookings. Bookings you already have
            are not affected, and you can resume it at any time.
          </>
        }
        confirmLabel="Pause bookings"
        cancelLabel="Keep it open"
        busy={busy}
        onConfirm={() => run("pause")}
      />
      <ConfirmDialog
        open={dialog === "remove"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Remove this package?"
        description={
          <>
            {strong} will be taken off Caterly. If it has bookings, it stays in
            their records and moves to your removed packages. If not, it is
            deleted. This can&apos;t be undone.
          </>
        }
        confirmLabel="Remove package"
        destructive
        busy={busy}
        onConfirm={() => run("remove")}
      />
    </div>
  )
}
