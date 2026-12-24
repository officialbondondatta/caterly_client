import type { BookingStatus } from "./types"

// URL slugs for the status tabs, and the value each one sends to the API.
export const BOOKING_TABS = [
  { slug: "", label: "All", status: undefined },
  { slug: "pending", label: "Pending", status: "Pending" },
  { slug: "confirmed", label: "Confirmed", status: "Confirmed" },
  { slug: "preparation", label: "Preparation", status: "Preparation" },
  { slug: "in-progress", label: "In progress", status: "In Progress" },
  { slug: "awaiting", label: "Awaiting payment", status: "Awaiting Payment" },
  { slug: "completed", label: "Completed", status: "Completed" },
  { slug: "rejected", label: "Rejected", status: "Rejected" },
  { slug: "cancelled", label: "Cancelled", status: "Cancelled" },
] as const satisfies readonly {
  slug: string
  label: string
  status?: BookingStatus | "Awaiting Payment"
}[]

export type BookingTab = (typeof BOOKING_TABS)[number]

export function bookingTab(value: string | string[] | undefined): BookingTab {
  const slug = Array.isArray(value) ? value[0] : value
  return BOOKING_TABS.find((t) => t.slug === slug) ?? BOOKING_TABS[0]
}

export function bookingsHref(base: string, slug: string, page = 1) {
  const params = new URLSearchParams()
  if (slug) params.set("status", slug)
  if (page > 1) params.set("page", String(page))
  const qs = params.toString()
  return qs ? `${base}?${qs}` : base
}
