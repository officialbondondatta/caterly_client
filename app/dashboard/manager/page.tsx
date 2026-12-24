import type { Metadata } from "next"
import { requireRole } from "@/app/lib/session"
import { PageHeader } from "@/components/dashboard/page-header"

export const metadata: Metadata = { title: "Caterer dashboard" }

export default async function ManagerOverview() {
  const user = await requireRole("Catering Manager")
  return (
    <PageHeader
      title={`Hi, ${user.name.split(" ")[0]}`}
      description="New requests, upcoming events and payments for your business."
    />
  )
}
