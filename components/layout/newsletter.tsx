"use client"

import { useState } from "react"
import { ArrowRight } from "lucide-react"

export function Newsletter() {
  const [message, setMessage] = useState("")
  return (
    <form onSubmit={(event) => { event.preventDefault(); setMessage("Thanks for your interest! Newsletter subscriptions are coming soon.") }} className="w-full md:max-w-md">
      <label htmlFor="newsletter-email" className="sr-only">Email address</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id="newsletter-email" name="email" type="email" autoComplete="email" required placeholder="Enter your email address" className="min-h-12 min-w-0 flex-1 rounded-lg border border-white/20 bg-white/5 px-4 text-sm text-white placeholder:text-stone-400 focus-visible:outline-2 focus-visible:outline-orange-400" />
        <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400">Subscribe <ArrowRight size={16} aria-hidden="true" /></button>
      </div>
      <p className="mt-3 text-xs text-stone-400">A little inspiration for your next gathering. No spam.</p>
      <p role="status" className="mt-2 text-sm text-orange-200">{message}</p>
    </form>
  )
}
