"use client"

import type { FormEvent } from "react"
import { ArrowRight } from "lucide-react"
import { toast } from "sonner"

export function Newsletter() {
  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // UI only, as the brief asks. Nothing is stored.
    toast.success("Subscribed to the monthly email.")
    event.currentTarget.reset()
  }

  return (
    <form onSubmit={subscribe} className="w-full md:max-w-md">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-2 rounded-full sm:flex-row sm:border sm:border-linen/15 sm:bg-linen/5 sm:p-1.5">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className="min-h-12 min-w-0 flex-1 rounded-full border border-linen/15 bg-linen/5 px-5 text-sm text-linen placeholder:text-linen/45 focus-visible:outline-2 focus-visible:outline-honey sm:border-0 sm:bg-transparent"
        />
        <button
          type="submit"
          className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-honey px-6 text-sm font-bold text-ink transition-colors hover:bg-linen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
        >
          Subscribe
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-3 pl-2 text-xs text-linen/55">
        One email a month listing new packages.
      </p>
    </form>
  )
}
