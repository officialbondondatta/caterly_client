"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { ApiError, api, clearToken, errorMessage } from "@/app/lib/api"
import { authClient } from "@/app/lib/auth-client"
import { uploadImage } from "@/app/lib/upload"
import { Button } from "@/components/ui/button"
import { PhotoPicker } from "@/components/ui/photo-picker"

const input =
  "mt-2 block w-full rounded-xl border border-input bg-card px-4 py-3 text-foreground transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none aria-invalid:border-destructive read-only:bg-secondary read-only:text-muted-foreground"

const PHONE = /^\+?[0-9][0-9\s-]{6,18}$/

type Errors = Partial<Record<"name" | "phone" | "image", string>>

export type ProfileUser = {
  name: string
  email: string
  image?: string | null
  phone?: string | null
}

// Same rules as the API's profile validator.
function validate(name: string, phone: string): Errors {
  const errors: Errors = {}
  if (name.length < 2) errors.name = "Name needs at least 2 characters."
  else if (name.length > 60) errors.name = "Keep the name under 60 characters."
  if (phone && !PHONE.test(phone)) errors.phone = "Enter a valid phone number."
  return errors
}

export function ProfileForm({ user }: { user: ProfileUser }) {
  const router = useRouter()
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone ?? "")
  const [photo, setPhoto] = useState<{ file: File | null; removed: boolean }>({
    file: null,
    removed: false,
  })
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  // Bumping the key resets the picker after a save.
  const [pickerKey, setPickerKey] = useState(0)

  const changed =
    name.trim() !== user.name ||
    phone.trim() !== (user.phone ?? "") ||
    !!photo.file ||
    (photo.removed && !!user.image)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(name.trim(), phone.trim())
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    try {
      const body: Record<string, string> = {
        name: name.trim(),
        phone: phone.trim(),
      }
      if (photo.file) body.image = await uploadImage(photo.file, "avatars")
      else if (photo.removed) body.image = ""
      await api("/api/profile", { method: "PATCH", body })
      // The cached token still carries the old name and photo.
      clearToken()
      // The navbar reads the session on the client, so ask it to refetch.
      authClient.$store.notify("$sessionSignal")
      setPhoto({ file: null, removed: false })
      setPickerKey((k) => k + 1)
      toast.success("Profile updated.")
      router.refresh()
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.details &&
        typeof error.details === "object"
      ) {
        setErrors(error.details as Errors)
      }
      toast.error(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className="rounded-3xl border border-border bg-card p-6 sm:p-8"
    >
      <h2 className="font-heading text-2xl font-semibold">Your details</h2>
      <div className="mt-6 grid gap-6 *:min-w-0">
        <PhotoPicker
          key={pickerKey}
          current={user.image}
          disabled={busy}
          onChange={setPhoto}
        />
        {errors.image && (
          <p role="alert" className="-mt-4 text-xs text-destructive">
            {errors.image}
          </p>
        )}

        <div className="grid gap-5 *:min-w-0 sm:grid-cols-2">
          <Field id="profile-name" label="Full name" error={errors.name}>
            <input
              id="profile-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              maxLength={60}
              aria-invalid={!!errors.name || undefined}
              aria-describedby={errors.name ? "profile-name-error" : undefined}
              className={input}
            />
          </Field>
          <Field
            id="profile-phone"
            label="Phone"
            hint="Optional"
            error={errors.phone}
          >
            <input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              placeholder="+880 1712 345678"
              maxLength={20}
              aria-invalid={!!errors.phone || undefined}
              aria-describedby={
                errors.phone ? "profile-phone-error" : undefined
              }
              className={input}
            />
          </Field>
          <Field
            className="sm:col-span-2"
            id="profile-email"
            label="Email"
            hint="Used to log in, cannot be changed"
          >
            <input
              id="profile-email"
              value={user.email}
              readOnly
              className={input}
            />
          </Field>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6">
        <Button type="submit" disabled={busy || !changed}>
          {busy ? "Saving…" : "Save changes"}
        </Button>
        {changed && !busy && (
          <button
            type="button"
            onClick={() => {
              setName(user.name)
              setPhone(user.phone ?? "")
              setPhoto({ file: null, removed: false })
              setPickerKey((k) => k + 1)
              setErrors({})
            }}
            className="px-2 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Discard changes
          </button>
        )}
      </div>
    </form>
  )
}

function Field({
  className,
  id,
  label,
  hint,
  error,
  children,
}: {
  className?: string
  id: string
  label: string
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm font-semibold"
      >
        {label}
        {hint && (
          <span className="text-xs font-normal text-muted-foreground">
            {hint}
          </span>
        )}
      </label>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  )
}
