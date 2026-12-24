"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { Role } from "@/app/lib/roles"
import { cn } from "@/lib/utils"
import { dashboardNav, roleLabel } from "./nav"

type User = { name: string; email: string; image?: string | null; role: Role }

// Overview matches exactly; other links also match their sub-pages.
function useActive(role: Role) {
  const pathname = usePathname()
  const [overview] = dashboardNav[role]
  return (href: string) =>
    href === overview.href
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`)
}

export function DashboardSidebar({ user }: { user: User }) {
  const isActive = useActive(user.role)

  return (
    <div className="rounded-3xl border border-border bg-card p-3">
      <div className="flex items-center gap-3 rounded-2xl bg-oat/50 p-3">
        {user.image ? (
          <Image
            src={user.image}
            alt=""
            width={44}
            height={44}
            unoptimized
            className="size-11 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="grid size-11 shrink-0 place-items-center rounded-full bg-terracotta font-heading font-semibold text-primary-foreground"
          >
            {user.name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="text-xs font-bold tracking-wide text-terracotta uppercase">
            {roleLabel[user.role]}
          </p>
        </div>
      </div>

      <nav aria-label="Dashboard" className="mt-3">
        <ul className="space-y-1">
          {dashboardNav[user.role].map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  isActive(href)
                    ? "bg-terracotta text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon aria-hidden size={18} />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

// Phones and tablets: the same links as a row that scrolls sideways.
export function DashboardTabs({ role }: { role: Role }) {
  const isActive = useActive(role)
  return (
    <nav
      aria-label="Dashboard"
      className="-mx-5 mb-8 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:hidden"
    >
      <ul className="flex w-max gap-2">
        {dashboardNav[role].map(({ label, href, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
                isActive(href)
                  ? "border-terracotta bg-terracotta text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon aria-hidden size={16} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
