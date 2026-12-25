"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Eye, EyeOff, Pencil, Star, StarOff, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/app/lib/api"
import { Button, buttonVariants } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

type Action = "hide" | "show" | "feature" | "unfeature" | "remove"

export function PackageModeration({
  id,
  name,
  isVisible,
  isFeatured,
  isArchived,
}: {
  id: string
  name: string
  isVisible: boolean
  isFeatured: boolean
  isArchived: boolean
}) {
  const router = useRouter()
  const [dialog, setDialog] = useState<"hide" | "remove" | null>(null)
  const [busy, setBusy] = useState<Action | null>(null)

  async function run(action: Action) {
    setBusy(action)
    try {
      const path = `/api/admin/packages/${id}`
      const data = await api<{ message: string }>(
        action === "remove"
          ? path
          : action === "hide" || action === "show"
            ? `${path}/visibility`
            : `${path}/featured`,
        action === "remove"
          ? { method: "DELETE" }
          : {
              method: "PATCH",
              body:
                action === "hide" || action === "show"
                  ? { isVisible: action === "show" }
                  : { isFeatured: action === "feature" },
            }
      )
      toast.success(data.message)
      setDialog(null)
      router.refresh()
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setBusy(null)
    }
  }

  const strong = <span className="font-semibold text-foreground">{name}</span>

  if (isArchived) {
    return (
      <p className="text-sm text-muted-foreground">
        Removed. Kept for past booking records.
      </p>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {isVisible && (
        <Link
          href={`/packages/${id}`}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          <Eye aria-hidden />
          View
        </Link>
      )}
      <Link
        href={`/dashboard/admin/packages/${id}/edit`}
        className={buttonVariants({ variant: "secondary", size: "sm" })}
      >
        <Pencil aria-hidden />
        Edit
      </Link>
      {isVisible &&
        (isFeatured ? (
          <Button
            variant="ghost"
            size="sm"
            disabled={busy !== null}
            onClick={() => run("unfeature")}
          >
            <StarOff aria-hidden />
            {busy === "unfeature" ? "Saving…" : "Unfeature"}
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            disabled={busy !== null}
            onClick={() => run("feature")}
          >
            <Star aria-hidden />
            {busy === "feature" ? "Saving…" : "Feature"}
          </Button>
        ))}
      {isVisible ? (
        <Button variant="ghost" size="sm" onClick={() => setDialog("hide")}>
          <EyeOff aria-hidden />
          Hide
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          disabled={busy !== null}
          onClick={() => run("show")}
        >
          <Eye aria-hidden />
          {busy === "show" ? "Showing…" : "Show again"}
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
        open={dialog === "hide"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Hide this package?"
        description={
          <>
            {strong} disappears from search and can&apos;t be booked. It also
            leaves the featured list. The caterer still sees it, marked as
            hidden by an admin. Existing bookings are not affected.
          </>
        }
        confirmLabel="Hide package"
        cancelLabel="Keep it visible"
        busy={busy === "hide"}
        onConfirm={() => run("hide")}
      />
      <ConfirmDialog
        open={dialog === "remove"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Remove this package?"
        description={
          <>
            {strong} will be taken off Caterly for good. If it has bookings, it
            stays in their records as a removed package. If not, it is deleted.
            This can&apos;t be undone.
          </>
        }
        confirmLabel="Remove package"
        destructive
        busy={busy === "remove"}
        onConfirm={() => run("remove")}
      />
    </div>
  )
}
