import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { serverFetch } from "@/app/lib/api-server"
import { requireRole } from "@/app/lib/session"
import type { TransactionDetail } from "@/app/lib/types"
import { TransactionDetailView } from "@/components/payments/transaction-detail"

export const metadata: Metadata = { title: "Transaction details" }

export default async function AdminTransactionPage({
  params,
}: PageProps<"/dashboard/admin/transactions/[id]">) {
  await requireRole("Admin")
  const { id } = await params
  const result = await serverFetch<{ payment: TransactionDetail }>(
    `/api/payments/${id}`,
    { auth: true }
  )
  if (!result.ok) {
    if (result.status === 400 || result.status === 404) notFound()
    throw new Error(`Transaction request failed with status ${result.status}`)
  }
  const payment = result.data.payment
  return (
    <TransactionDetailView
      payment={payment}
      back={{ href: "/dashboard/admin/transactions", label: "Transactions" }}
      bookingHref={`/dashboard/admin/bookings/${payment.bookingId}`}
      showCaterer
    />
  )
}
