import "server-only"
import { notFound } from "next/navigation"
import { serverFetch } from "./api-server"
import type { PackageDetail } from "./types"

export async function loadPackage(id: string) {
  const result = await serverFetch<{ package: PackageDetail }>(
    `/api/packages/${id}`
  )
  if (result.ok) return result.data.package
  // 400 is an invalid id, 404 a missing or hidden package.
  if (result.status === 400 || result.status === 404) notFound()
  throw new Error(`Package request failed with status ${result.status}`)
}
