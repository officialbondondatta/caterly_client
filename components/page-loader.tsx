import { CookingPot } from "lucide-react"

// Used by the payment pages while Stripe checks the session.
export function PageLoader() {
  return (
    <div role="status" className="grid min-h-[60vh] place-items-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <CookingPot
          aria-hidden
          size={34}
          className="animate-bounce text-terracotta"
        />
        <span className="text-sm font-semibold">Loading…</span>
      </div>
    </div>
  )
}
