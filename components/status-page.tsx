import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export function StatusPage({
  code,
  icon: Icon,
  title,
  children,
  actions,
  className,
}: {
  code?: string
  icon: LucideIcon
  title: string
  children: React.ReactNode
  actions: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "grid min-h-[70vh] place-items-center bg-linear-to-b from-oat/50 to-background px-5 py-20",
        className
      )}
    >
      <div className="flex max-w-lg flex-col items-center text-center">
        <div className="relative">
          <span className="grid size-20 -rotate-6 place-items-center rounded-3xl bg-terracotta/12 text-terracotta">
            <Icon aria-hidden size={36} strokeWidth={1.6} />
          </span>
          {code && (
            <span className="absolute -right-6 -bottom-3 rotate-6 rounded-full bg-card px-3 py-1 font-heading text-sm font-semibold text-olive shadow-md shadow-espresso/10">
              {code}
            </span>
          )}
        </div>
        <h1 className="mt-9 font-heading text-4xl font-semibold text-balance sm:text-5xl">{title}</h1>
        <div className="mt-4 text-lg text-pretty text-muted-foreground">{children}</div>
        <div className="mt-9 flex flex-wrap justify-center gap-3">{actions}</div>
      </div>
    </section>
  )
}
