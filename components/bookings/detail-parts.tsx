import type { LucideIcon } from "lucide-react"

export function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex gap-3">
      <Icon aria-hidden size={18} className="mt-0.5 shrink-0 text-terracotta" />
      <div className="min-w-0">
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="font-semibold wrap-break-word">{value}</dd>
      </div>
    </div>
  )
}

export function Row({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="ml-auto min-w-0 text-right font-semibold wrap-break-word">
        {value}
      </dd>
    </div>
  )
}
