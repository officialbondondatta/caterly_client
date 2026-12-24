import { requireRole } from "@/app/lib/session"

export default async function ManagerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole("Catering Manager")
  return children
}
