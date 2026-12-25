import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { serverFetch } from "@/app/lib/api-server"
import { requireRole } from "@/app/lib/session"
import type { TransactionDetail } from "@/app/lib/types"
import { TransactionDetailView } from "@/components/payments/transaction-detail"

export const metadata: Metadata = { title: "Transaction details" }

export default async function ManagerTransactionPage({
  params,
}: PageProps<"/dashboard/manager/payments/[id]">) {
  await requireRole("Catering Manager")
  const { id } = await params
  // The API only returns payments for this caterer's own bookings.
  const result = await serverFetch<{ payment: TransactionDetail }>(
    `/api/payments/${id}`,
    { auth: true }
  )
  if (!result.ok) {
    if (result.status === 400 || result.status === 404) notFound()
    throw new Error(`Transaction request failed with status ${result.status}`)
  }
  return (
    <TransactionDetailView
      payment={result.data.payment}
      back={{ href: "/dashboard/manager/payments", label: "Payments" }}
      showCaterer={false}
    />
  )
}
