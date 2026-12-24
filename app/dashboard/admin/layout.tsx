import { requireRole } from "@/app/lib/session"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole("Admin")
  return children
}
