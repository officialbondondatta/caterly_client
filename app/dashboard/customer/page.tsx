import type { Metadata } from "next"
import { requireRole } from "@/app/lib/session"
import { PageHeader } from "@/components/dashboard/page-header"

export const metadata: Metadata = { title: "Dashboard" }

export default async function CustomerOverview() {
  const user = await requireRole("Customer")
  return (
    <PageHeader
      title={`Hi, ${user.name.split(" ")[0]}`}
      description="Your bookings, payments and upcoming events in one place."
    />
  )
}
