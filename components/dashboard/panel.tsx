import Link from "next/link"
import { cn } from "@/lib/utils"

export function Panel({
  title,
  link,
  className,
  children,
}: {
  title: string
  link?: { href: string; label: string }
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      className={cn(
        "rounded-3xl border border-border bg-card p-5 sm:p-6",
        className
      )}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-semibold">{title}</h2>
        {link && (
          <Link
            href={link.href}
            className="text-sm font-bold text-terracotta underline-offset-4 hover:underline"
          >
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}
