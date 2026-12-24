import { requireRole } from "@/app/lib/session"

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole("Customer")
  return children
}
