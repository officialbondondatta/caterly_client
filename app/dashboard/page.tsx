import { redirect } from "next/navigation"
import { dashboardPath } from "@/app/lib/roles"
import { requireUser } from "@/app/lib/session"

export default async function DashboardPage() {
  const user = await requireUser()
  redirect(dashboardPath[user.role])
}
