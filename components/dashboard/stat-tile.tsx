import type { LucideIcon } from "lucide-react"

export function StatTile({
  icon: Icon,
  label,
  value,
  note,
}: {
  icon: LucideIcon
  label: string
  value: string
  note?: string
}) {
  return (
    <div className="@container rounded-3xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-muted-foreground">{label}</p>
        <span className="grid size-9 place-items-center rounded-xl bg-terracotta/10 text-terracotta">
          <Icon aria-hidden size={18} />
        </span>
      </div>
      <p className="mt-3 font-heading text-xl font-semibold text-balance tabular-nums @[12rem]:text-2xl @[16rem]:text-3xl">
        {value}
      </p>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  )
}
