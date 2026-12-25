import Link from "next/link"
import { bdt, when } from "@/app/lib/format"
import type { Transaction, TransactionStatus } from "@/app/lib/types"
import { cn } from "@/lib/utils"

const tone: Record<TransactionStatus, string> = {
  Paid: "bg-olive/15 text-olive",
  Pending: "bg-honey/20 text-espresso dark:text-honey",
  Failed: "bg-destructive/10 text-destructive",
  Refunded: "bg-muted text-foreground",
}

export function TransactionBadge({ status }: { status: TransactionStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold",
        tone[status]
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  )
}

// Shared by the customer, caterer and admin payment pages. `who` names the column(s) for the other party.
export function TransactionsTable({
  payments,
  who,
  bookingHref,
  detailHref,
}: {
  payments: Transaction[]
  who: "caterer" | "customer" | "both"
  bookingHref?: (bookingId: string) => string
  detailHref?: (paymentId: string) => string
}) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-3xl border border-border bg-card xl:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-oat/40 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Transaction</th>
              <th className="px-4 py-3 font-semibold">Package</th>
              {who === "caterer" ? (
                <th className="px-4 py-3 font-semibold">Caterer</th>
              ) : null}
              {who === "customer" || who === "both" ? (
                <th className="px-4 py-3 font-semibold">Customer</th>
              ) : null}
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 text-right font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {payments.map((p) => (
              <tr key={p._id} className="align-top">
                <td className="px-4 py-4">
                  {detailHref ? (
                    <Link
                      href={detailHref(p._id)}
                      className="font-mono text-xs font-semibold whitespace-nowrap text-terracotta underline-offset-4 hover:underline"
                    >
                      {p.transactionId}
                    </Link>
                  ) : (
                    <p className="font-mono text-xs font-semibold whitespace-nowrap">
                      {p.transactionId}
                    </p>
                  )}
                  {p.method && (
                    <p className="mt-1 text-xs whitespace-nowrap text-muted-foreground">
                      {p.method}
                    </p>
                  )}
                </td>
                <td className="px-4 py-4">
                  {bookingHref ? (
                    <Link
                      href={bookingHref(p.bookingId)}
                      className="font-semibold hover:text-terracotta"
                    >
                      {p.packageName}
                    </Link>
                  ) : (
                    <span className="font-semibold">{p.packageName}</span>
                  )}
                  {who === "both" && p.manager && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      by {p.manager.businessName ?? p.manager.name}
                    </p>
                  )}
                  {p.failureReason && (
                    <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                      {p.failureReason}
                    </p>
                  )}
                </td>
                {who === "caterer" && (
                  <td className="px-4 py-4">
                    {p.manager?.businessName ?? p.manager?.name ?? "-"}
                  </td>
                )}
                {(who === "customer" || who === "both") && (
                  <td className="px-4 py-4">
                    <p>{p.customerName}</p>
                    {p.customerEmail && (
                      <p className="text-xs text-muted-foreground">
                        {p.customerEmail}
                      </p>
                    )}
                  </td>
                )}
                <td className="px-4 py-4 whitespace-nowrap text-muted-foreground">
                  {when(p.paidAt ?? p.createdAt)}
                </td>
                <td className="px-4 py-4 text-right font-semibold whitespace-nowrap tabular-nums">
                  {bdt(p.amount)}
                </td>
                <td className="px-4 py-4">
                  <TransactionBadge status={p.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 xl:hidden">
        {payments.map((p) => (
          <li
            key={p._id}
            className="rounded-3xl border border-border bg-card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">{p.packageName}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {p.transactionId}
                </p>
              </div>
              <TransactionBadge status={p.status} />
            </div>
            <div className="mt-3 flex items-end justify-between gap-3 text-sm">
              <div className="text-muted-foreground">
                {(who === "caterer" || who === "both") && (
                  <p>{p.manager?.businessName ?? p.manager?.name}</p>
                )}
                {(who === "customer" || who === "both") && (
                  <p>{p.customerName}</p>
                )}
                <p>{when(p.paidAt ?? p.createdAt)}</p>
                {p.method && <p>{p.method}</p>}
              </div>
              <p className="font-heading text-lg font-semibold">
                {bdt(p.amount)}
              </p>
            </div>
            {(detailHref || bookingHref) && (
              <Link
                href={
                  detailHref ? detailHref(p._id) : bookingHref!(p.bookingId)
                }
                className="mt-3 inline-block text-sm font-semibold text-terracotta hover:underline"
              >
                {detailHref ? "View details" : "View booking"}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
