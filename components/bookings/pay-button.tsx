"use client"

import { useEffect, useState } from "react"
import { CreditCard, LoaderCircle } from "lucide-react"
import { bdt } from "@/app/lib/format"
import { Button } from "@/components/ui/button"

// A plain form POST: the route handler creates the Stripe Checkout session and redirects with 303.
export function PayButton({
  bookingId,
  amount,
}: {
  bookingId: string
  amount: number
}) {
  const [busy, setBusy] = useState(false)

  // Coming back from Stripe with the back button restores the page from cache; reset the button then.
  useEffect(() => {
    const reset = () => setBusy(false)
    window.addEventListener("pageshow", reset)
    return () => window.removeEventListener("pageshow", reset)
  }, [])
  return (
    <form
      action="/api/checkout_sessions"
      method="POST"
      onSubmit={() => setBusy(true)}
    >
      <input type="hidden" name="bookingId" value={bookingId} />
      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy ? (
          <LoaderCircle aria-hidden className="animate-spin" />
        ) : (
          <CreditCard aria-hidden />
        )}
        {busy ? "Opening checkout" : `Pay ${bdt(amount)}`}
      </Button>
    </form>
  )
}
