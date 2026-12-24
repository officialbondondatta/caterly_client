import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { BookOpenCheck, CalendarCheck, Package, Wallet } from "lucide-react"
import { serverFetch } from "@/app/lib/api-server"
import { bdt, count, monthYear } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { AdminManagerDetail } from "@/app/lib/types"
import { AccountActions } from "@/components/admin/account-actions"
import { BookingRows } from "@/components/admin/booking-rows"
import { Panel } from "@/components/dashboard/panel"
import { StatTile } from "@/components/dashboard/stat-tile"
import { BackLink } from "@/components/manager/back-link"
import { Avatar } from "@/components/reviews/review-parts"

export const metadata: Metadata = { title: "Caterer" }

type Pkg = AdminManagerDetail["packages"][number]

function packageState(p: Pkg) {
  if (p.isArchived) return { label: "Removed", tone: "bg-muted" }
  if (!p.isVisible) return { label: "Hidden", tone: "bg-destructive/10" }
  if (!p.isAvailable) return { label: "Paused", tone: "bg-honey/20" }
  return { label: "Listed", tone: "bg-olive/15" }
}

export default async function AdminManagerPage({
  params,
}: PageProps<"/dashboard/admin/managers/[id]">) {
  await requireRole("Admin")
  const { id } = await params

  const result = await serverFetch<AdminManagerDetail>(
    `/api/admin/managers/${id}`,
    { auth: true }
  )
  if (!result.ok && (result.status === 400 || result.status === 404)) notFound()
  if (!result.ok)
    throw new Error(`Caterer request failed with status ${result.status}`)
  const { manager: m, packages, bookings } = result.data
  const title = m.businessName || m.name

  return (
    <>
      <BackLink href="/dashboard/admin/managers" label="Caterers" />
      <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          {m.businessImage ? (
            <Image
              src={m.businessImage}
              alt=""
              width={96}
              height={96}
              className="size-24 shrink-0 rounded-2xl object-cover"
            />
          ) : (
            <Avatar name={title} className="size-24 rounded-2xl text-3xl" />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-3xl font-semibold">{title}</h1>
              {m.isActive === false && (
                <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-semibold text-destructive">
                  Inactive
                </span>
              )}
            </div>
            {m.businessDescription && (
              <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
                {m.businessDescription}
              </p>
            )}
            <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm *:min-w-0 sm:grid-cols-2">
              <Detail label="Owner" value={`${m.name} · ${m.email}`} />
              <Detail
                label="Phone"
                value={m.businessPhone || m.phone || "Not added"}
              />
              <Detail
                label="Kitchen"
                value={m.businessAddress || "Not added"}
              />
              <Detail label="Joined" value={monthYear(m.createdAt)} />
            </dl>
          </div>
        </div>
        <div className="mt-6 border-t border-border pt-5">
          <AccountActions
            id={m._id}
            name={title}
            role={m.role}
            isActive={m.isActive !== false}
            size="default"
          />
        </div>
      </section>

      <div className="mt-6 grid gap-3 *:min-w-0 min-[360px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatTile
          icon={Package}
          label="Packages"
          value={count(m.packageCount)}
          note="Not counting removed ones"
        />
        <StatTile
          icon={BookOpenCheck}
          label="Bookings"
          value={count(m.bookingCount)}
        />
        <StatTile
          icon={CalendarCheck}
          label="Completed events"
          value={count(m.completedEvents)}
        />
        <StatTile icon={Wallet} label="Earned" value={bdt(m.revenue)} />
      </div>

      <div className="mt-6 grid items-start gap-6 *:min-w-0 2xl:grid-cols-2">
        <Panel title="Packages">
          {packages.length ? (
            <ul className="divide-y divide-border">
              {packages.map((p) => {
                const state = packageState(p)
                return (
                  <li key={p._id} className="flex items-center gap-4 py-3">
                    <Image
                      src={p.image}
                      alt=""
                      width={56}
                      height={56}
                      className="size-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      {p.isVisible && !p.isArchived ? (
                        <Link
                          href={`/packages/${p._id}`}
                          className="block truncate font-semibold hover:underline"
                        >
                          {p.name}
                        </Link>
                      ) : (
                        <p className="truncate font-semibold">{p.name}</p>
                      )}
                      <p className="truncate text-sm text-muted-foreground">
                        {p.category?.name && `${p.category.name} · `}
                        {bdt(p.pricePerPerson)} per guest
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${state.tone}`}
                    >
                      {state.label}
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No packages yet.</p>
          )}
        </Panel>
        <Panel title="Recent bookings">
          {bookings.length ? (
            <BookingRows bookings={bookings} show="customer" />
          ) : (
            <p className="text-sm text-muted-foreground">No bookings yet.</p>
          )}
        </Panel>
      </div>
    </>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="truncate">{value}</dd>
    </div>
  )
}
