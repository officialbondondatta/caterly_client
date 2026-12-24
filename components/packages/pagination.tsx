import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

// 1 … 4 5 6 … 12
function pageWindow(page: number, totalPages: number) {
  const pages = new Set([1, totalPages, page - 1, page, page + 1])
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b)
  const out: (number | "gap")[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap")
    out.push(p)
  })
  return out
}

const item =
  "grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm font-bold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40"

export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number
  totalPages: number
  hrefFor: (page: number) => string
}) {
  if (totalPages <= 1) return null

  return (
    <nav
      aria-label="Pages"
      className="mt-12 flex items-center justify-center gap-1.5"
    >
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          className={cn(item, "hover:bg-secondary")}
          aria-label="Previous page"
        >
          <ChevronLeft aria-hidden size={18} />
        </Link>
      ) : (
        <span className={cn(item, "text-muted-foreground/50")} aria-hidden>
          <ChevronLeft size={18} />
        </span>
      )}

      <ul className="flex items-center gap-1.5">
        {pageWindow(page, totalPages).map((p, i) =>
          p === "gap" ? (
            <li
              key={`gap-${i}`}
              aria-hidden
              className="px-1 text-muted-foreground"
            >
              …
            </li>
          ) : (
            <li key={p}>
              <Link
                href={hrefFor(p)}
                aria-label={`Page ${p}`}
                aria-current={p === page ? "page" : undefined}
                className={cn(
                  item,
                  p === page
                    ? "bg-terracotta text-primary-foreground"
                    : "border border-border bg-card hover:bg-secondary"
                )}
              >
                {p}
              </Link>
            </li>
          )
        )}
      </ul>

      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          className={cn(item, "hover:bg-secondary")}
          aria-label="Next page"
        >
          <ChevronRight aria-hidden size={18} />
        </Link>
      ) : (
        <span className={cn(item, "text-muted-foreground/50")} aria-hidden>
          <ChevronRight size={18} />
        </span>
      )}
    </nav>
  )
}
