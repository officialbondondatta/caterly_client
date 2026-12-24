"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/app/lib/api"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function AddCaterer() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit() {
    const value = email.trim().toLowerCase()
    if (!EMAIL.test(value)) {
      setError("Enter a valid email address.")
      return
    }
    setBusy(true)
    setError("")
    try {
      const data = await api<{ message: string }>("/api/admin/managers", {
        method: "POST",
        body: { email: value },
      })
      toast.success(data.message)
      setOpen(false)
      setEmail("")
      router.refresh()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Button
        onClick={() => {
          setError("")
          setOpen(true)
        }}
      >
        <Plus aria-hidden />
        Add caterer
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Add a caterer"
        description="The caterer registers a Caterly account first. Enter that email and the account becomes a caterer account, ready to list packages."
        confirmLabel="Make caterer"
        cancelLabel="Cancel"
        busy={busy}
        onConfirm={submit}
      >
        <label htmlFor="caterer-email" className="text-sm font-semibold">
          Account email
        </label>
        <input
          id="caterer-email"
          type="email"
          autoComplete="off"
          value={email}
          maxLength={120}
          onChange={(e) => {
            setEmail(e.target.value)
            setError("")
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              submit()
            }
          }}
          placeholder="kitchen@example.com"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "caterer-email-error" : undefined}
          className="mt-2 block h-11 w-full rounded-xl border border-input bg-background px-4 text-sm placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none aria-invalid:border-destructive"
        />
        {error && (
          <p
            id="caterer-email-error"
            role="alert"
            className="mt-1.5 text-xs text-destructive"
          >
            {error}
          </p>
        )}
      </ConfirmDialog>
    </>
  )
}
