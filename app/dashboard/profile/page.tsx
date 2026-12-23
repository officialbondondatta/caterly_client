import { redirect } from "next/navigation"
import { dashboardPath } from "@/app/lib/roles"
import { requireUser } from "@/app/lib/session"

export default async function ProfileRedirect() {
  const user = await requireUser("/dashboard/profile")
  redirect(`${dashboardPath[user.role]}/profile`)
}
