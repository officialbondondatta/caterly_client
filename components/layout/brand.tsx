import Link from "next/link"
import { CookingPot } from "lucide-react"

export function Brand() {
  return (
    <Link href="/" aria-label="CaterPro home" className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500">
      <span className="flex size-10 items-center justify-center rounded-xl bg-orange-600 text-white"><CookingPot size={24} aria-hidden="true" /></span>
      <span className="text-2xl font-bold tracking-tight">Cater<span className="text-orange-600">Pro</span></span>
    </Link>
  )
}
