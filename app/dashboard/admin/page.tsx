import type { Metadata } from "next"
import { requireRole } from "@/app/lib/session"
import { PageHeader } from "@/components/dashboard/page-header"

export const metadata: Metadata = { title: "Admin dashboard" }

export default async function AdminOverview() {
  const user = await requireRole("Admin")
  return (
    <PageHeader
      title={`Hi, ${user.name.split(" ")[0]}`}
      description="Bookings, payments, caterers and customers across Caterly."
    />
  )
}
