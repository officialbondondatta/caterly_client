import { CookingPot } from "lucide-react"

// Used by loading.tsx files on public routes.
export function PageLoader() {
  return (
    <div role="status" className="grid min-h-[60vh] place-items-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <CookingPot aria-hidden size={34} className="animate-bounce text-terracotta" />
        <span className="text-sm font-semibold">Loading…</span>
      </div>
    </div>
  )
}
