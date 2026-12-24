"use client"

import { useEffect, useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { CircleCheck, LoaderCircle } from "lucide-react"
import { toast } from "sonner"
import { api, ApiError, errorMessage } from "@/app/lib/api"
import { bdt, count } from "@/app/lib/format"
import { EVENT_TYPES, type EventType, type Quote } from "@/app/lib/types"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Field =
  | "eventType"
  | "guestCount"
  | "eventDate"
  | "eventTime"
  | "location"
  | "contactPhone"
  | "specialRequests"
type Values = Record<Field, string>
type Errors = Partial<Record<Field, string>>

type PackageSummary = {
  _id: string
  name: string
  image: string
  businessName: string
  pricePerPerson: number
  minGuests: number
}

const MAX_GUESTS = 5000
const MAX_REQUESTS = 500

const input =
  "mt-2 block w-full rounded-xl border border-input bg-card px-4 py-3 text-foreground transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none aria-invalid:border-destructive"

// Same rules as the server's booking validator, so most mistakes show before a request is sent.
function validate(
  v: Values,
  minGuests: number,
  dates: { min: string; max: string }
): Errors {
  const errors: Errors = {}
  const guests = Number(v.guestCount)
  if (!v.eventType) errors.eventType = "Choose the type of event."
  if (!v.guestCount) errors.guestCount = "Enter the number of guests."
  else if (!Number.isInteger(guests))
    errors.guestCount = "Use a whole number of guests."
  else if (guests < minGuests)
    errors.guestCount = `Minimum ${minGuests} guests.`
  else if (guests > MAX_GUESTS)
    errors.guestCount = `For more than ${MAX_GUESTS} guests, contact the caterer directly.`
  if (!v.eventDate) errors.eventDate = "Choose an event date."
  else if (v.eventDate < dates.min)
    errors.eventDate = "Book at least 2 days before the event."
  else if (v.eventDate > dates.max)
    errors.eventDate = "Bookings open up to one year ahead."
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.eventTime))
    errors.eventTime = "Choose a serving time."
  if (v.location.trim().length < 8)
    errors.location = "Enter the full event address."
  else if (v.location.trim().length > 200)
    errors.location = "Keep the address under 200 characters."
  if (!/^\+?[0-9][0-9\s-]{6,18}$/.test(v.contactPhone.trim()))
    errors.contactPhone = "Enter a valid phone number."
  if (v.specialRequests.length > MAX_REQUESTS)
    errors.specialRequests = "Keep special requests under 500 characters."
  return errors
}

type QuoteState =
  | { status: "loading" }
  | { status: "ok"; quote: Quote }
  | { status: "error"; message: string }

export function BookingForm({
  pkg,
  defaultEventType,
  defaultPhone,
  dates,
}: {
  pkg: PackageSummary
  defaultEventType?: EventType
  defaultPhone?: string
  dates: { min: string; max: string }
}) {
  const [values, setValues] = useState<Values>({
    eventType: defaultEventType ?? "",
    guestCount: String(pkg.minGuests),
    eventDate: "",
    eventTime: "",
    location: "",
    contactPhone: defaultPhone ?? "",
    specialRequests: "",
  })
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState<{ id: string; total: number } | null>(null)
  const [quote, setQuote] = useState<QuoteState>({ status: "loading" })

  const guests = Number(values.guestCount)
  const guestsValid =
    Number.isInteger(guests) && guests >= pkg.minGuests && guests <= MAX_GUESTS

  // The total shown comes from the server's quote, the same calculation the booking uses.
  useEffect(() => {
    if (!guestsValid) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setQuote({ status: "loading" })
      try {
        const data = await api<Quote>("/api/bookings/quote", {
          method: "POST",
          body: { packageId: pkg._id, guestCount: guests },
          signal: controller.signal,
        })
        setQuote({ status: "ok", quote: data })
      } catch (error) {
        if (!controller.signal.aborted)
          setQuote({ status: "error", message: errorMessage(error) })
      }
    }, 350)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [guests, guestsValid, pkg._id])

  const set = (field: Field) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    if (errors[field])
      setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(values, pkg.minGuests, dates)
    setErrors(found)
    const firstField = Object.keys(found)[0]
    if (firstField) {
      document.getElementById(`booking-${firstField}`)?.focus()
      return
    }

    setSubmitting(true)
    try {
      const data = await api<{
        message: string
        booking: { _id: string; totalAmount: number }
      }>("/api/bookings", {
        method: "POST",
        body: {
          packageId: pkg._id,
          eventType: values.eventType,
          guestCount: guests,
          eventDate: values.eventDate,
          eventTime: values.eventTime,
          location: values.location.trim(),
          contactPhone: values.contactPhone.trim(),
          specialRequests: values.specialRequests.trim(),
        },
      })
      toast.success(data.message)
      setSent({ id: data.booking._id, total: data.booking.totalAmount })
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.details &&
        typeof error.details === "object"
      ) {
        setErrors(error.details as Errors)
      }
      if (error instanceof ApiError && error.status === 401) {
        toast.error("Your session ended. Log in again to send the request.")
      } else {
        toast.error(errorMessage(error))
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 text-center shadow-lg shadow-espresso/5 sm:p-10">
        <CircleCheck aria-hidden size={48} className="mx-auto text-olive" />
        <h2 className="mt-4 font-heading text-3xl font-semibold">
          Request sent
        </h2>
        <p className="mt-3 leading-7 text-muted-foreground">
          {pkg.businessName} will confirm or decline your booking for{" "}
          {count(guests)} guests. You&apos;ll get a notification either way. The
          total is {bdt(sent.total)}, paid after the event.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/dashboard/customer" className={buttonVariants()}>
            Go to my bookings
          </Link>
          <Link
            href="/packages"
            className={buttonVariants({ variant: "outline" })}
          >
            Browse more packages
          </Link>
        </div>
      </div>
    )
  }

  const fieldProps = (field: Field) => ({
    id: `booking-${field}`,
    name: field,
    value: values[field],
    onChange: set(field),
    "aria-invalid": !!errors[field] || undefined,
    "aria-describedby": errors[field] ? `booking-${field}-error` : undefined,
  })

  return (
    <form
      noValidate
      onSubmit={submit}
      className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-12"
    >
      <div className="space-y-8">
        <fieldset className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <legend className="sr-only">Event</legend>
          <h2 className="font-heading text-2xl font-semibold">The event</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Label
              field="eventType"
              label="Type of event"
              error={errors.eventType}
            >
              <select
                {...fieldProps("eventType")}
                className={cn(input, "cursor-pointer")}
              >
                <option value="" disabled>
                  Choose one
                </option>
                {EVENT_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </Label>
            <Label
              field="guestCount"
              label="Number of guests"
              hint={`At least ${count(pkg.minGuests)}`}
              error={errors.guestCount}
            >
              <input
                {...fieldProps("guestCount")}
                type="number"
                inputMode="numeric"
                min={pkg.minGuests}
                max={MAX_GUESTS}
                step={1}
                className={input}
              />
            </Label>
            <Label
              field="eventDate"
              label="Date"
              hint="At least 2 days from today"
              error={errors.eventDate}
            >
              <input
                {...fieldProps("eventDate")}
                type="date"
                min={dates.min}
                max={dates.max}
                className={input}
              />
            </Label>
            <Label
              field="eventTime"
              label="Serving time"
              error={errors.eventTime}
            >
              <input
                {...fieldProps("eventTime")}
                type="time"
                step={900}
                className={input}
              />
            </Label>
          </div>
        </fieldset>

        <fieldset className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <legend className="sr-only">Venue and contact</legend>
          <h2 className="font-heading text-2xl font-semibold">
            Venue and contact
          </h2>
          <div className="mt-6 grid gap-5">
            <Label
              field="location"
              label="Event address"
              error={errors.location}
            >
              <textarea
                {...fieldProps("location")}
                rows={2}
                maxLength={200}
                placeholder="Venue name, road, area"
                className={cn(input, "resize-none")}
              />
            </Label>
            <Label
              field="contactPhone"
              label="Contact number"
              hint="The caterer calls this number"
              error={errors.contactPhone}
            >
              <input
                {...fieldProps("contactPhone")}
                type="tel"
                autoComplete="tel"
                placeholder="+880 1XXX XXXXXX"
                className={input}
              />
            </Label>
            <Label
              field="specialRequests"
              label="Special requests (optional)"
              hint={`${values.specialRequests.length}/${MAX_REQUESTS}`}
              error={errors.specialRequests}
            >
              <textarea
                {...fieldProps("specialRequests")}
                rows={4}
                maxLength={MAX_REQUESTS}
                placeholder="Allergies, less spice, a separate kids' table, serving setup"
                className={cn(input, "resize-y")}
              />
            </Label>
          </div>
        </fieldset>
      </div>

      <aside
        aria-label="Booking summary"
        className="lg:sticky lg:top-24 lg:self-start"
      >
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-lg shadow-espresso/5">
          <div className="flex gap-4 border-b border-border p-5">
            <Image
              src={pkg.image}
              alt=""
              width={80}
              height={80}
              className="size-20 shrink-0 rounded-2xl object-cover"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-olive">
                {pkg.businessName}
              </p>
              <p className="mt-1 font-heading text-lg leading-snug font-semibold">
                {pkg.name}
              </p>
            </div>
          </div>

          <dl className="space-y-3 p-5 text-sm" aria-live="polite">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Price per guest</dt>
              <dd className="font-semibold">{bdt(pkg.pricePerPerson)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Guests</dt>
              <dd className="font-semibold">
                {guestsValid ? count(guests) : "-"}
              </dd>
            </div>
            <div className="flex items-end justify-between gap-4 border-t border-dashed border-border pt-4">
              <dt className="font-semibold">Total</dt>
              <dd className="font-heading text-2xl font-semibold text-terracotta">
                {!guestsValid ? (
                  <span className="font-sans text-base font-normal text-muted-foreground">
                    Check guests
                  </span>
                ) : quote.status === "loading" ? (
                  <LoaderCircle
                    aria-label="Calculating"
                    className="animate-spin text-muted-foreground"
                  />
                ) : quote.status === "ok" ? (
                  bdt(quote.quote.totalAmount)
                ) : (
                  <span className="block max-w-56 text-right font-sans text-sm leading-5 font-normal text-destructive">
                    {quote.message}
                  </span>
                )}
              </dd>
            </div>
          </dl>

          <div className="border-t border-border p-5">
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              {submitting && (
                <LoaderCircle aria-hidden className="animate-spin" />
              )}
              {submitting ? "Sending request" : "Send booking request"}
            </Button>
            <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
              No payment now. Once the caterer confirms and the event is done,
              you pay the total by card.
            </p>
          </div>
        </div>
      </aside>
    </form>
  )
}

function Label({
  field,
  label,
  hint,
  error,
  children,
}: {
  field: Field
  label: string
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label
        htmlFor={`booking-${field}`}
        className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm font-semibold"
      >
        <span className="whitespace-nowrap">{label}</span>
        {hint && (
          <span className="text-xs font-normal text-muted-foreground">
            {hint}
          </span>
        )}
      </label>
      {children}
      {error && (
        <p
          id={`booking-${field}-error`}
          className="mt-1.5 text-sm font-semibold text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  )
}
