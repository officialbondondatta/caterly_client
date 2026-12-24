"use client"

import { usePathname } from "next/navigation"

// The dashboard has its own navigation, so the marketing footer is left out there.
export function HideOnDashboard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return pathname.startsWith("/dashboard") ? null : children
}
