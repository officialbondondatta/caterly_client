import "server-only"
import { notFound } from "next/navigation"
import { serverApi, serverFetch } from "./api-server"
import type { Category, PackageDetail } from "./types"

export async function loadPackage(id: string) {
  const result = await serverFetch<{ package: PackageDetail }>(
    `/api/packages/${id}`
  )
  if (result.ok) return result.data.package
  // 400 is an invalid id, 404 a missing or hidden package.
  if (result.status === 400 || result.status === 404) notFound()
  throw new Error(`Package request failed with status ${result.status}`)
}

// Occasions (most packages first) and the price span for the filter panel.
export async function loadPackageFilters() {
  const [data, range] = await Promise.all([
    serverApi<{ categories: Category[] }>("/api/categories", {
      revalidate: 300,
    }),
    serverApi<{ min: number; max: number }>("/api/packages/price-range", {
      revalidate: 300,
    }),
  ])
  const categories = (data?.categories ?? []).toSorted(
    (a, b) => b.packageCount - a.packageCount
  )
  return { categories, range }
}
