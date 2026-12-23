import Link from "next/link"
import { ConciergeBell } from "lucide-react"
import { cn } from "@/lib/utils"

export function Brand({ tone = "default" }: { tone?: "default" | "light" }) {
  return (
    <Link
      href="/"
      aria-label="Caterly home"
      className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta"
    >
      <span className="flex size-10 -rotate-6 items-center justify-center rounded-2xl bg-terracotta text-cream shadow-md shadow-terracotta/30 transition-transform duration-300 group-hover:rotate-0">
        <ConciergeBell size={22} aria-hidden="true" />
      </span>
      <span
        className={cn(
          "font-heading text-2xl font-semibold tracking-tight",
          tone === "light" ? "text-linen" : "text-foreground"
        )}
      >
        Cater<span className="text-terracotta italic">ly</span>
      </span>
    </Link>
  )
}
