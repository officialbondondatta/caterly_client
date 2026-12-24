import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export function BackLink() {
  return (
    <Link
      href="/dashboard/manager/packages"
      className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft aria-hidden size={16} />
      My packages
    </Link>
  )
}
