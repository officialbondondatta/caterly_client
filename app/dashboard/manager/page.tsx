import type { Metadata } from "next"
import { requireRole } from "@/app/lib/session"

export const metadata: Metadata = { title: "Dashboard" }

export default async function ManagerOverview() {
  const user = await requireRole("Catering Manager")
  return (
    <section className="mx-auto max-w-6xl px-5 py-14">
      <p className="text-sm font-semibold text-terracotta">Catering Manager</p>
      <h1 className="mt-1 font-heading text-4xl font-semibold">Hi, {user.name.split(" ")[0]}</h1>
    </section>
  )
}
