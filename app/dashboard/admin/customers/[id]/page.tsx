import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { BookOpenCheck, CalendarDays, Wallet } from "lucide-react"
import { serverFetch } from "@/app/lib/api-server"
import { bdt, count, eventDay, monthYear } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { AdminUserDetail } from "@/app/lib/types"
import { AccountActions } from "@/components/admin/account-actions"
import { BookingRows } from "@/components/admin/booking-rows"
import { roleLabel } from "@/components/dashboard/nav"
import { Panel } from "@/components/dashboard/panel"
import { StatTile } from "@/components/dashboard/stat-tile"
import { BackLink } from "@/components/manager/back-link"
import { Avatar } from "@/components/reviews/review-parts"

export const metadata: Metadata = { title: "Customer" }

export default async function AdminCustomerPage({
  params,
}: PageProps<"/dashboard/admin/customers/[id]">) {
  const me = await requireRole("Admin")
  const { id } = await params

  const result = await serverFetch<AdminUserDetail>(`/api/admin/users/${id}`, {
    auth: true,
  })
  if (!result.ok && (result.status === 400 || result.status === 404)) notFound()
  if (!result.ok)
    throw new Error(`Account request failed with status ${result.status}`)
  const { user: u, bookings } = result.data
  const isCaterer = u.role === "Catering Manager"

  return (
    <>
      <BackLink href="/dashboard/admin/customers" label="Customers" />
      <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={u.name} image={u.image} className="size-20 text-2xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-3xl font-semibold">{u.name}</h1>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold">
                {roleLabel[u.role]}
              </span>
              {u.isActive === false && (
                <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-semibold text-destructive">
                  Inactive
                </span>
              )}
            </div>
            <p className="mt-1 truncate text-muted-foreground">
              {u.email}
              {u.phone && ` · ${u.phone}`}
            </p>
            <p className="text-sm text-muted-foreground">
              Joined {monthYear(u.createdAt)}
            </p>
          </div>
        </div>
        <div className="mt-6 border-t border-border pt-5">
          {u._id === me.id ? (
            <p className="text-sm text-muted-foreground">
              This is your account. Edit it from{" "}
              <Link
                href="/dashboard/admin/profile"
                className="font-semibold text-terracotta hover:underline"
              >
                Profile
              </Link>
              .
            </p>
          ) : (
            <AccountActions
              id={u._id}
              name={u.name}
              role={u.role}
              isActive={u.isActive !== false}
              size="default"
            />
          )}
          {isCaterer && (
            <p className="mt-3 text-sm text-muted-foreground">
              This is a caterer account.{" "}
              <Link
                href={`/dashboard/admin/managers/${u._id}`}
                className="font-semibold text-terracotta hover:underline"
              >
                See their packages and bookings
              </Link>
            </p>
          )}
        </div>
      </section>

      {!isCaterer && (
        <>
          <div className="mt-6 grid gap-4 *:min-w-0 sm:grid-cols-3">
            <StatTile
              icon={BookOpenCheck}
              label="Bookings"
              value={count(u.bookingCount)}
            />
            <StatTile icon={Wallet} label="Paid" value={bdt(u.totalSpent)} />
            <StatTile
              icon={CalendarDays}
              label="Last booking"
              value={u.lastBookingAt ? eventDay(u.lastBookingAt) : "None"}
            />
          </div>
          <Panel title="Bookings" className="mt-6">
            {bookings.length ? (
              <BookingRows bookings={bookings} show="caterer" />
            ) : (
              <p className="text-sm text-muted-foreground">
                {u.name} hasn&apos;t booked anything yet.
              </p>
            )}
          </Panel>
        </>
      )}
    </>
  )
}
