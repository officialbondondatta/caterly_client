import "server-only"
import { cache } from "react"
import { headers } from "next/headers"
import { forbidden, redirect } from "next/navigation"
import { auth } from "./auth"
import { dashboardPath, isRole, type Role } from "./roles"

// One session lookup per request, shared by layouts and pages.
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }))

// Only same-site paths are allowed as a redirect target after login.
export function safeNext(next: string | string[] | undefined) {
  const value = Array.isArray(next) ? next[0] : next
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null
  if (/^\/(login|register)(\/|\?|$)/.test(value)) return null
  return value
}

export async function requireUser(next = "/dashboard") {
  const session = await getSession()
  if (!session) redirect(`/login?next=${encodeURIComponent(next)}`)
  const role: Role = isRole(session.user.role) ? session.user.role : "Customer"
  return { ...session.user, role }
}

export async function requireRole(role: Role) {
  const user = await requireUser(dashboardPath[role])
  if (user.role !== role) forbidden()
  return user
}

export async function homeFor() {
  const session = await getSession()
  if (!session) return null
  return dashboardPath[isRole(session.user.role) ? session.user.role : "Customer"]
}
