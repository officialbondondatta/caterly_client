import type { Metadata } from "next"
import Link from "next/link"
import { serverApi } from "@/app/lib/api-server"
import { count, eventDay } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import type { AdminReviewList } from "@/app/lib/types"
import {
  EmptyList,
  firstParam,
  listHref,
  pickParam,
} from "@/components/admin/list-filters"
import { ReviewVisibility } from "@/components/admin/review-visibility"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/packages/pagination"
import { Avatar, Stars } from "@/components/reviews/review-parts"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Reviews" }

const BASE = "/dashboard/admin/reviews"
const SHOW = ["all", "visible", "hidden"] as const
const DEFAULTS = { show: "all" }

export default async function AdminReviewsPage({
  searchParams,
}: PageProps<"/dashboard/admin/reviews">) {
  await requireRole("Admin")
  const params = await searchParams
  const show = pickParam(params.show, SHOW)
  const page = Math.max(1, Math.floor(Number(firstParam(params.page))) || 1)

  const data = await serverApi<AdminReviewList>("/api/reviews/admin", {
    auth: true,
    query: { visibility: show, page, limit: 10 },
  })

  return (
    <>
      <PageHeader
        title="Reviews"
        description="Customers review an event after they pay. Hide a review that is abusive, fake or off topic."
      />
      <nav aria-label="Filter reviews" className="mt-8">
        <ul className="flex flex-wrap gap-2">
          {SHOW.map((s) => (
            <li key={s}>
              <Link
                href={listHref(BASE, { show: s }, DEFAULTS)}
                scroll={false}
                aria-current={s === show ? "page" : undefined}
                className={cn(
                  "inline-flex rounded-full border px-4 py-2 text-sm font-semibold capitalize transition-colors",
                  s === show
                    ? "border-espresso bg-espresso text-cream dark:border-cream dark:bg-cream dark:text-espresso"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {s}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {!data ? (
        <EmptyList>
          Reviews couldn&apos;t be loaded. Refresh the page to try again.
        </EmptyList>
      ) : data.total === 0 ? (
        <EmptyList>
          {show === "hidden" ? "No hidden reviews." : "No reviews yet."}
        </EmptyList>
      ) : data.reviews.length === 0 ? (
        <EmptyList>
          There is no page {page}.{" "}
          <Link
            href={listHref(BASE, { show }, DEFAULTS)}
            className="font-semibold text-terracotta hover:underline"
          >
            Go to page 1
          </Link>
        </EmptyList>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted-foreground">
            {count(data.total)} {data.total === 1 ? "review" : "reviews"}
          </p>
          <ul className="mt-3 grid gap-4 *:min-w-0 xl:grid-cols-2">
            {data.reviews.map((r) => (
              <li
                key={r._id}
                className={cn(
                  "flex min-w-0 flex-col rounded-3xl border border-border bg-card p-5",
                  !r.isVisible && "border-dashed bg-card/60"
                )}
              >
                <div className="flex items-center gap-3">
                  <Avatar
                    name={r.customerName}
                    image={r.customerImage}
                    className="size-10"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{r.customerName}</p>
                    <Stars rating={r.rating} size={14} />
                  </div>
                  {!r.isVisible && (
                    <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-semibold text-destructive">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="mt-3 flex-1 text-sm leading-6 wrap-break-word">
                  {r.comment}
                </p>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
                  <p className="min-w-0 text-xs text-muted-foreground">
                    <Link
                      href={`/packages/${r.packageId}`}
                      className="font-semibold text-foreground hover:underline"
                    >
                      {r.packageName}
                    </Link>{" "}
                    by {r.businessName}
                    <br />
                    {r.eventType} · {eventDay(r.createdAt)}
                  </p>
                  <ReviewVisibility
                    id={r._id}
                    customerName={r.customerName}
                    isVisible={r.isVisible}
                  />
                </div>
              </li>
            ))}
          </ul>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            hrefFor={(p) => listHref(BASE, { show, page: p }, DEFAULTS)}
          />
        </>
      )}
    </>
  )
}
