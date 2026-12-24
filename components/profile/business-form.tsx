"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { ApiError, api, errorMessage } from "@/app/lib/api"
import { Button } from "@/components/ui/button"
import { ImageUpload } from "@/components/ui/image-upload"
import { cn } from "@/lib/utils"

const input =
  "mt-2 block w-full rounded-xl border border-input bg-card px-4 py-3 text-foreground transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none aria-invalid:border-destructive"

const PHONE = /^\+?[0-9][0-9\s-]{6,18}$/

export type Business = {
  businessName?: string | null
  businessDescription?: string | null
  businessPhone?: string | null
  businessAddress?: string | null
  businessImage?: string | null
}

type Values = {
  businessName: string
  businessDescription: string
  businessPhone: string
  businessAddress: string
  businessImage: string | null
}
type Errors = Partial<Record<keyof Values, string>>

// Same rules as the API's business validator.
function validate(v: Values): Errors {
  const e: Errors = {}
  const name = v.businessName.trim()
  if (name.length < 2)
    e.businessName = "Business name needs at least 2 characters."
  else if (name.length > 80)
    e.businessName = "Keep the business name under 80 characters."
  const about = v.businessDescription.trim()
  if (about.length < 20)
    e.businessDescription = "Write at least 20 characters about your business."
  else if (about.length > 600)
    e.businessDescription = "Keep the description under 600 characters."
  if (!PHONE.test(v.businessPhone.trim()))
    e.businessPhone = "Enter a valid phone number."
  const address = v.businessAddress.trim()
  if (address.length < 8) e.businessAddress = "Enter the full address."
  else if (address.length > 200)
    e.businessAddress = "Keep the address under 200 characters."
  return e
}

export function BusinessForm({ business }: { business: Business }) {
  const router = useRouter()
  const initial: Values = {
    businessName: business.businessName ?? "",
    businessDescription: business.businessDescription ?? "",
    businessPhone: business.businessPhone ?? "",
    businessAddress: business.businessAddress ?? "",
    businessImage: business.businessImage ?? null,
  }
  const [values, setValues] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [uploading, setUploading] = useState(false)
  const [busy, setBusy] = useState(false)

  const changed = (Object.keys(values) as (keyof Values)[]).some(
    (k) => (values[k] ?? "") !== (saved[k] ?? "")
  )
  const set = (key: keyof Values, value: string | null) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const fieldProps = (key: keyof Values) => ({
    id: `biz-${key}`,
    "aria-invalid": !!errors[key] || undefined,
    "aria-describedby": errors[key] ? `biz-${key}-error` : undefined,
  })

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const data = await api<{ message: string }>("/api/profile/business", {
        method: "PATCH",
        body: {
          businessName: values.businessName.trim(),
          businessDescription: values.businessDescription.trim(),
          businessPhone: values.businessPhone.trim(),
          businessAddress: values.businessAddress.trim(),
          businessImage: values.businessImage ?? "",
        },
      })
      setSaved(values)
      toast.success(data.message)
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
      <h2 className="font-heading text-2xl font-semibold">Your business</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Customers see this on each of your package pages.
      </p>

      <div className="mt-6 grid gap-5 *:min-w-0 sm:grid-cols-[12rem_1fr]">
        <div>
          <p className="text-sm font-semibold">
            Photo{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </p>
          <ImageUpload
            className="mt-2"
            folder="businesses"
            label="Business photo"
            value={values.businessImage}
            onChange={(url) => set("businessImage", url)}
            onBusyChange={setUploading}
            error={errors.businessImage}
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Your kitchen, team or a signature dish.
          </p>
        </div>

        <div className="grid content-start gap-5 *:min-w-0">
          <Field
            label="Business name"
            id="biz-businessName"
            error={errors.businessName}
          >
            <input
              {...fieldProps("businessName")}
              value={values.businessName}
              onChange={(e) => set("businessName", e.target.value)}
              maxLength={80}
              placeholder="Tandoor Table"
              className={input}
            />
          </Field>
          <Field
            label="About your business"
            hint={`${values.businessDescription.trim().length} / 600`}
            id="biz-businessDescription"
            error={errors.businessDescription}
          >
            <textarea
              {...fieldProps("businessDescription")}
              value={values.businessDescription}
              onChange={(e) => set("businessDescription", e.target.value)}
              rows={6}
              placeholder="What you cook, how many guests you can serve, and the areas you deliver to."
              className={cn(input, "resize-y")}
            />
          </Field>
        </div>

        <div className="grid gap-5 *:min-w-0 sm:col-span-2 sm:grid-cols-[2fr_3fr]">
          <Field
            label="Business phone"
            id="biz-businessPhone"
            error={errors.businessPhone}
          >
            <input
              {...fieldProps("businessPhone")}
              type="tel"
              value={values.businessPhone}
              onChange={(e) => set("businessPhone", e.target.value)}
              maxLength={20}
              placeholder="+880 1819 553210"
              className={input}
            />
          </Field>
          <Field
            label="Kitchen address"
            id="biz-businessAddress"
            error={errors.businessAddress}
          >
            <input
              {...fieldProps("businessAddress")}
              value={values.businessAddress}
              onChange={(e) => set("businessAddress", e.target.value)}
              maxLength={200}
              placeholder="House 8, Road 13, Banani, Dhaka"
              className={input}
            />
          </Field>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6">
        <Button type="submit" disabled={busy || uploading || !changed}>
          {busy
            ? "Saving…"
            : uploading
              ? "Waiting for upload…"
              : "Save business details"}
        </Button>
        {changed && !busy && (
          <button
            type="button"
            onClick={() => {
              setValues(saved)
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
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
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
