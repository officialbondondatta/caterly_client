"use client"

import { useActionState, useEffect, useState } from "react"
import { CircleCheck, LoaderCircle } from "lucide-react"
import { toast } from "sonner"
import {
  CONTACT_TOPICS,
  type ContactField,
  type ContactState,
  type ContactTopic,
} from "@/app/lib/contact"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { sendContactMessage } from "./actions"

const input =
  "mt-2 block w-full rounded-xl border border-input bg-card px-4 py-3 text-foreground transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none aria-invalid:border-destructive"

export function ContactForm({
  defaultTopic,
  defaultName,
  defaultEmail,
}: {
  defaultTopic: ContactTopic
  defaultName?: string
  defaultEmail?: string
}) {
  const [state, action, pending] = useActionState<ContactState, FormData>(
    sendContactMessage,
    { status: "idle" }
  )
  const [topic, setTopic] = useState<string>(defaultTopic)
  const [dismissed, setDismissed] = useState<ContactState | null>(null)

  useEffect(() => {
    if (state.status === "error" && state.message) toast.error(state.message)
    if (state.status === "sent")
      toast.success("Message sent. We'll reply by email.")
  }, [state])

  if (state.status === "sent" && dismissed !== state) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-border bg-card p-10 text-center">
        <CircleCheck aria-hidden size={44} className="text-olive" />
        <h2 className="mt-4 font-heading text-2xl font-semibold">
          Thanks, we got your message
        </h2>
        <p className="mt-2 max-w-sm text-muted-foreground">
          We reply to every message by email, usually within one working day.
        </p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => setDismissed(state)}
        >
          Send another message
        </Button>
      </div>
    )
  }

  const v = state.status === "error" ? (state.values ?? {}) : {}
  const err = state.status === "error" ? (state.errors ?? {}) : {}
  const fieldProps = (field: ContactField) => ({
    id: `contact-${field}`,
    name: field,
    "aria-invalid": !!err[field] || undefined,
    "aria-describedby": err[field] ? `contact-${field}-error` : undefined,
  })

  return (
    <form
      action={action}
      noValidate
      className="rounded-3xl border border-border bg-card p-6 sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field field="name" label="Your name" error={err.name}>
          <input
            {...fieldProps("name")}
            autoComplete="name"
            defaultValue={v.name ?? defaultName}
            className={input}
          />
        </Field>
        <Field field="email" label="Email" error={err.email}>
          <input
            {...fieldProps("email")}
            type="email"
            autoComplete="email"
            defaultValue={v.email ?? defaultEmail}
            className={input}
          />
        </Field>
        <Field field="phone" label="Phone (optional)" error={err.phone}>
          <input
            {...fieldProps("phone")}
            type="tel"
            autoComplete="tel"
            placeholder="+880 1XXX XXXXXX"
            defaultValue={v.phone}
            className={input}
          />
        </Field>
        <Field field="topic" label="Topic" error={err.topic}>
          <select
            {...fieldProps("topic")}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className={cn(input, "cursor-pointer")}
          >
            {CONTACT_TOPICS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {topic === "partner" && (
        <p className="mt-5 rounded-2xl bg-olive/10 p-4 text-sm leading-6">
          Tell us your business name, the area you cook in, the events you cater
          and roughly how many guests you can serve. Caterer accounts are set up
          by our team after a short call.
        </p>
      )}

      <div className="mt-5">
        <Field field="message" label="Message" error={err.message}>
          <textarea
            {...fieldProps("message")}
            rows={6}
            maxLength={2000}
            defaultValue={v.message}
            placeholder={
              topic === "booking"
                ? "Which booking is it about, and what do you need?"
                : topic === "partner"
                  ? "Business name, area, events you cater"
                  : "How can we help?"
            }
            className={cn(input, "resize-y")}
          />
        </Field>
      </div>

      {/* Spam trap: hidden from people and screen readers. */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="hidden"
      />

      <div className="mt-6 flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          We only use your details to reply to this message.
        </p>
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="w-full sm:w-auto"
        >
          {pending && <LoaderCircle aria-hidden className="animate-spin" />}
          {pending ? "Sending" : "Send message"}
        </Button>
      </div>
    </form>
  )
}

function Field({
  field,
  label,
  error,
  children,
}: {
  field: ContactField
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={`contact-${field}`} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <p
          id={`contact-${field}-error`}
          className="mt-1.5 text-sm font-semibold text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  )
}
