import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton"

// Sits inside the role layout, so the access check finishes before anything streams.
export default function Loading() {
  return <DashboardSkeleton />
}
