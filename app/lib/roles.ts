export const ROLES = ["Customer", "Catering Manager", "Admin"] as const
export type Role = (typeof ROLES)[number]

export const dashboardPath: Record<Role, string> = {
  Customer: "/dashboard/customer",
  "Catering Manager": "/dashboard/manager",
  Admin: "/dashboard/admin",
}

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value)
}
