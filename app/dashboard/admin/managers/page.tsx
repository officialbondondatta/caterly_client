import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt, count, monthYear } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { AdminManager } from "@/app/lib/types"
import { AccountActions } from "@/components/admin/account-actions"
import { AddCaterer } from "@/components/admin/add-caterer"
import {
  EmptyList,
  firstParam,
  ListFilters,
  listHref,
  pickParam,
} from "@/components/admin/list-filters"
import { PageHeader } from "@/components/dashboard/page-header"
import { Avatar } from "@/components/reviews/review-parts"

export const metadata: Metadata = { title: "Caterers" }

const BASE = "/dashboard/admin/managers"
const STATUSES = ["all", "active", "inactive"] as const
const DEFAULTS = { status: "all" }

export default async function AdminManagersPage({
  searchParams,
}: PageProps<"/dashboard/admin/managers">) {
  await requireRole("Admin")
  const params = await searchParams
  const query = {
    status: pickParam(params.status, STATUSES),
    search: firstParam(params.search)?.trim().slice(0, 80) ?? "",
  }

  const data = await serverApi<{ managers: AdminManager[] }>(
    "/api/admin/managers",
    { auth: true, query: { search: query.search || undefined } }
  )
  const all = data?.managers ?? []
  const active = all.filter((m) => m.isActive !== false)
  const shown =
    query.status === "active"
      ? active
      : query.status === "inactive"
        ? all.filter((m) => m.isActive === false)
        : all

  return (
    <>
      <PageHeader
        title="Caterers"
        description="Businesses that list packages on Caterly, with their bookings and earnings."
        actions={<AddCaterer />}
      />
      <div className="mt-8">
        <ListFilters
          base={BASE}
          query={query}
          defaults={DEFAULTS}
          searchLabel="Business, name or email"
          chips={{
            key: "status",
            label: "Filter by status",
            options: [
              { value: "all", label: "All", count: all.length },
              { value: "active", label: "Active", count: active.length },
              {
                value: "inactive",
                label: "Inactive",
                count: all.length - active.length,
              },
            ],
          }}
        />
      </div>

      {!data ? (
        <EmptyList>
          Caterers couldn&apos;t be loaded. Refresh the page to try again.
        </EmptyList>
      ) : shown.length === 0 ? (
        <EmptyList>
          {query.search ? (
            <>
              No caterers match &ldquo;{query.search}&rdquo;.{" "}
              <Link
                href={listHref(BASE, { ...query, search: "" }, DEFAULTS)}
                className="font-semibold text-terracotta hover:underline"
              >
                Clear search
              </Link>
            </>
          ) : query.status === "inactive" ? (
            "No deactivated caterers."
          ) : (
            "No caterers yet. Use Add caterer to turn a registered account into a caterer account."
          )}
        </EmptyList>
      ) : (
        <ul className="mt-6 grid gap-4 *:min-w-0 2xl:grid-cols-2">
          {shown.map((m) => (
            <li
              key={m._id}
              className="@container flex min-w-0 flex-col rounded-3xl border border-border bg-card p-5 sm:p-6"
            >
              <div className="flex items-start gap-4">
                {m.businessImage ? (
                  <Image
                    src={m.businessImage}
                    alt=""
                    width={64}
                    height={64}
                    className="size-16 shrink-0 rounded-2xl object-cover"
                  />
                ) : (
                  <Avatar
                    name={m.businessName || m.name}
                    className="size-16 rounded-2xl text-xl"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`${BASE}/${m._id}`}
                      className="font-heading text-xl font-semibold hover:underline"
                    >
                      {m.businessName || m.name}
                    </Link>
                    {m.isActive === false && <InactiveBadge />}
                  </div>
                  <p className="truncate text-sm text-muted-foreground">
                    {m.name} · {m.email}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Joined {monthYear(m.createdAt)}
                    {m.businessPhone && ` · ${m.businessPhone}`}
                  </p>
                </div>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-muted/60 p-4 *:min-w-0 @xl:grid-cols-4">
                <Figure label="Packages" value={count(m.packageCount)} />
                <Figure label="Bookings" value={count(m.bookingCount)} />
                <Figure label="Completed" value={count(m.completedEvents)} />
                <Figure label="Earned" value={bdt(m.revenue)} />
              </dl>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <AccountActions
                  id={m._id}
                  name={m.businessName || m.name}
                  role={m.role}
                  isActive={m.isActive !== false}
                />
                <Link
                  href={`${BASE}/${m._id}`}
                  className="inline-flex items-center gap-1 text-sm font-bold text-terracotta hover:underline"
                >
                  Packages and bookings
                  <ChevronRight aria-hidden size={16} />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-semibold whitespace-nowrap tabular-nums">{value}</dd>
    </div>
  )
}

function InactiveBadge() {
  return (
    <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-semibold text-destructive">
      Inactive
    </span>
  )
}
