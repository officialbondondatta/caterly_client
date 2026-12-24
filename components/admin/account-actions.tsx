"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Ban, RotateCcw, UserCog } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/app/lib/api"
import { ROLES, type Role } from "@/app/lib/roles"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { cn } from "@/lib/utils"

const ROLE_INFO: Record<Role, { label: string; note: string }> = {
  Customer: { label: "Customer", note: "Books packages and pays for events." },
  "Catering Manager": {
    label: "Caterer",
    note: "Lists packages and handles booking requests.",
  },
  Admin: { label: "Admin", note: "Manages users, packages and payments." },
}

export function AccountActions({
  id,
  name,
  role,
  isActive,
  size = "sm",
}: {
  id: string
  name: string
  role: Role
  isActive: boolean
  size?: "sm" | "default"
}) {
  const router = useRouter()
  const [dialog, setDialog] = useState<"deactivate" | "role" | null>(null)
  const [busy, setBusy] = useState(false)
  const [nextRole, setNextRole] = useState<Role>(role)
  const [roleError, setRoleError] = useState("")

  const statusPath =
    role === "Catering Manager"
      ? `/api/admin/managers/${id}/status`
      : `/api/admin/users/${id}/status`

  async function setActive(next: boolean) {
    setBusy(true)
    try {
      const data = await api<{ message: string }>(statusPath, {
        method: "PATCH",
        body: { isActive: next },
      })
      toast.success(data.message)
      setDialog(null)
      router.refresh()
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  async function changeRole() {
    if (nextRole === role) {
      setRoleError("Pick a different role.")
      return
    }
    setBusy(true)
    setRoleError("")
    try {
      const data = await api<{ message: string }>(
        `/api/admin/users/${id}/role`,
        { method: "PATCH", body: { role: nextRole } }
      )
      toast.success(data.message)
      setDialog(null)
      router.refresh()
    } catch (error) {
      setRoleError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  const strong = <span className="font-semibold text-foreground">{name}</span>

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="secondary"
        size={size}
        onClick={() => {
          setNextRole(role)
          setRoleError("")
          setDialog("role")
        }}
      >
        <UserCog aria-hidden />
        Change role
      </Button>
      {isActive ? (
        <Button
          variant="ghost"
          size={size}
          onClick={() => setDialog("deactivate")}
          className="text-destructive hover:bg-destructive/10"
        >
          <Ban aria-hidden />
          Deactivate
        </Button>
      ) : (
        <Button
          variant="ghost"
          size={size}
          disabled={busy}
          onClick={() => setActive(true)}
        >
          <RotateCcw aria-hidden />
          {busy ? "Reactivating…" : "Reactivate"}
        </Button>
      )}

      <ConfirmDialog
        open={dialog === "deactivate"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Deactivate this account?"
        description={
          role === "Catering Manager" ? (
            <>
              {strong} will be logged out and can&apos;t log in. Their packages
              are hidden from customers until you reactivate the account.
              Existing bookings stay in everyone&apos;s records.
            </>
          ) : (
            <>
              {strong} will be logged out and can&apos;t log in or book until
              you reactivate the account. Their booking history is kept.
            </>
          )
        }
        confirmLabel="Deactivate"
        cancelLabel="Keep active"
        destructive
        busy={busy}
        onConfirm={() => setActive(false)}
      />

      <ConfirmDialog
        open={dialog === "role"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Change role"
        description={
          <>
            Choose what {strong} can do on Caterly. They get a notification and
            see the new dashboard the next time they log in.
          </>
        }
        confirmLabel="Save role"
        cancelLabel="Cancel"
        busy={busy}
        onConfirm={changeRole}
      >
        <fieldset>
          <legend className="sr-only">Role</legend>
          <div className="space-y-2">
            {ROLES.map((r) => (
              <label
                key={r}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/25",
                  nextRole === r
                    ? "border-terracotta bg-terracotta/6"
                    : "border-border hover:bg-muted/60"
                )}
              >
                <input
                  type="radio"
                  name={`role-${id}`}
                  value={r}
                  checked={nextRole === r}
                  onChange={() => {
                    setNextRole(r)
                    setRoleError("")
                  }}
                  className="mt-1 accent-terracotta"
                />
                <span>
                  <span className="block text-sm font-semibold">
                    {ROLE_INFO[r].label}
                    {r === role && (
                      <span className="ml-2 font-normal text-muted-foreground">
                        current
                      </span>
                    )}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {ROLE_INFO[r].note}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {roleError && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {roleError}
            </p>
          )}
        </fieldset>
      </ConfirmDialog>
    </div>
  )
}
