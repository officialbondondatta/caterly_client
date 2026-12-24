import { CalendarDays, Mail, ShieldCheck } from "lucide-react"
import { monthYear } from "@/app/lib/format"
import type { Role } from "@/app/lib/roles"
import { roleLabel } from "@/components/dashboard/nav"
import { Avatar } from "@/components/reviews/review-parts"

export function AccountCard({
  user,
  note,
}: {
  user: {
    name: string
    email: string
    image?: string | null
    role: Role
    createdAt: Date | string
  }
  note: React.ReactNode
}) {
  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-center gap-3">
        <Avatar name={user.name} image={user.image} className="size-14" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="text-sm text-muted-foreground">
            {roleLabel[user.role]} account
          </p>
        </div>
      </div>
      <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
        <div className="flex items-center gap-3">
          <Mail aria-hidden size={16} className="shrink-0 text-terracotta" />
          <dt className="sr-only">Email</dt>
          <dd className="min-w-0 truncate">{user.email}</dd>
        </div>
        <div className="flex items-center gap-3">
          <CalendarDays
            aria-hidden
            size={16}
            className="shrink-0 text-terracotta"
          />
          <dt className="sr-only">Member since</dt>
          <dd>Member since {monthYear(user.createdAt)}</dd>
        </div>
        <div className="flex items-start gap-3">
          <ShieldCheck
            aria-hidden
            size={16}
            className="mt-0.5 shrink-0 text-terracotta"
          />
          <dt className="sr-only">Role</dt>
          <dd className="text-muted-foreground">{note}</dd>
        </div>
      </dl>
    </section>
  )
}
