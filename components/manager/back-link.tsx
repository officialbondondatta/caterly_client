import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export function BackLink({
  href = "/dashboard/manager/packages",
  label = "My packages",
}: {
  href?: string
  label?: string
}) {
  return (
    <Link
      href={href}
      className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft aria-hidden size={16} />
      {label}
    </Link>
  )
}
