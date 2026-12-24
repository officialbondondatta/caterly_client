import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { serverApi } from "@/app/lib/api-server"
import { bdt, count, eventDay, monthYear } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { AdminUserList } from "@/app/lib/types"
import { AccountActions } from "@/components/admin/account-actions"
import {
  EmptyList,
  firstParam,
  ListFilters,
  listHref,
  pickParam,
} from "@/components/admin/list-filters"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/packages/pagination"
import { Avatar } from "@/components/reviews/review-parts"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Customers" }

const BASE = "/dashboard/admin/customers"
const PAGE_SIZE = 10
const SHOW = ["customers", "admins"] as const
const STATUSES = ["all", "active", "inactive"] as const
const SORTS = ["newest", "oldest", "name"] as const
const DEFAULTS = { show: "customers", status: "all", sort: "newest" }

type Query = {
  show: (typeof SHOW)[number]
  status: (typeof STATUSES)[number]
  sort: (typeof SORTS)[number]
  search: string
  page: number
}

export default async function AdminCustomersPage({
  searchParams,
}: PageProps<"/dashboard/admin/customers">) {
  const me = await requireRole("Admin")
  const params = await searchParams
  const query: Query = {
    show: pickParam(params.show, SHOW),
    status: pickParam(params.status, STATUSES),
    sort: pickParam(params.sort, SORTS),
    search: firstParam(params.search)?.trim().slice(0, 80) ?? "",
    page: Math.max(1, Math.floor(Number(firstParam(params.page))) || 1),
  }

  return (
    <>
      <PageHeader
        title="Customers"
        description="People who book on Caterly. Deactivate an account or change its role here."
      />
      <nav
        aria-label="Account type"
        className="mt-8 inline-flex rounded-full border border-border bg-card p-1"
      >
        {SHOW.map((s) => (
          <Link
            key={s}
            href={listHref(BASE, { show: s }, DEFAULTS)}
            aria-current={query.show === s ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition-colors",
              query.show === s
                ? "bg-terracotta text-cream"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {s}
          </Link>
        ))}
      </nav>
      <div className="mt-4">
        <ListFilters
          base={BASE}
          query={query}
          defaults={DEFAULTS}
          searchLabel="Name, email or phone"
          chips={{
            key: "status",
            label: "Filter by status",
            options: [
              { value: "all", label: "All" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ],
          }}
          sorts={{
            key: "sort",
            options: [
              { value: "newest", label: "Newest" },
              { value: "oldest", label: "Oldest" },
              { value: "name", label: "Name" },
            ],
          }}
        />
      </div>
      <Suspense
        key={listHref(BASE, query, DEFAULTS)}
        fallback={<ListSkeleton />}
      >
        <UserList query={query} myId={me.id} />
      </Suspense>
    </>
  )
}

async function UserList({ query, myId }: { query: Query; myId: string }) {
  const data = await serverApi<AdminUserList>("/api/admin/users", {
    auth: true,
    query: {
      role: query.show === "admins" ? "Admin" : "Customer",
      status: query.status,
      sort: query.sort,
      search: query.search || undefined,
      page: query.page,
      limit: PAGE_SIZE,
    },
  })
  const noun = query.show === "admins" ? "admin" : "customer"

  if (!data) {
    return (
      <EmptyList>
        Accounts couldn&apos;t be loaded. Refresh the page to try again.
      </EmptyList>
    )
  }
  if (data.total === 0) {
    return (
      <EmptyList>
        {query.search ? (
          <>
            No {noun}s match &ldquo;{query.search}&rdquo;.{" "}
            <Link
              href={listHref(BASE, { ...query, search: "", page: 1 }, DEFAULTS)}
              className="font-semibold text-terracotta hover:underline"
            >
              Clear search
            </Link>
          </>
        ) : query.status === "inactive" ? (
          `No deactivated ${noun}s.`
        ) : (
          `No ${noun}s yet.`
        )}
      </EmptyList>
    )
  }
  if (data.users.length === 0) {
    return (
      <EmptyList>
        There is no page {query.page}.{" "}
        <Link
          href={listHref(BASE, { ...query, page: 1 }, DEFAULTS)}
          className="font-semibold text-terracotta hover:underline"
        >
          Go to page 1
        </Link>
      </EmptyList>
    )
  }

  return (
    <>
      <p className="mt-6 text-sm text-muted-foreground">
        {count(data.total)} {data.total === 1 ? noun : `${noun}s`}
      </p>
      <ul className="mt-3 divide-y divide-border rounded-3xl border border-border bg-card">
        {data.users.map((u) => (
          <li
            key={u._id}
            className="grid gap-4 p-5 *:min-w-0 sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center"
          >
            <div className="flex min-w-0 items-center gap-4">
              <Avatar name={u.name} image={u.image} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`${BASE}/${u._id}`}
                    className="font-semibold hover:underline"
                  >
                    {u.name}
                  </Link>
                  {u.isActive === false && (
                    <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-semibold text-destructive">
                      Inactive
                    </span>
                  )}
                  {u._id === myId && (
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold">
                      You
                    </span>
                  )}
                </div>
                <p className="truncate text-sm text-muted-foreground">
                  {u.email}
                  {u.phone && ` · ${u.phone}`}
                </p>
                <p className="text-xs text-muted-foreground">
                  Joined {monthYear(u.createdAt)}
                  {query.show === "customers" &&
                    (u.bookingCount
                      ? ` · ${u.bookingCount} ${u.bookingCount === 1 ? "booking" : "bookings"}, ${bdt(u.totalSpent)} paid`
                      : " · No bookings yet")}
                  {u.lastBookingAt &&
                    ` · last booked ${eventDay(u.lastBookingAt)}`}
                </p>
              </div>
            </div>
            {u._id === myId ? (
              <p className="text-sm text-muted-foreground lg:text-right">
                Edit your own account from{" "}
                <Link
                  href="/dashboard/admin/profile"
                  className="font-semibold text-terracotta hover:underline"
                >
                  Profile
                </Link>
              </p>
            ) : (
              <AccountActions
                id={u._id}
                name={u.name}
                role={u.role}
                isActive={u.isActive !== false}
              />
            )}
          </li>
        ))}
      </ul>
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(page) => listHref(BASE, { ...query, page }, DEFAULTS)}
      />
    </>
  )
}

function ListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading accounts"
      className="mt-9 h-96 animate-pulse rounded-3xl bg-muted"
    />
  )
}
