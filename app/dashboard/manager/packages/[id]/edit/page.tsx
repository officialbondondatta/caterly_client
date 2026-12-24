import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { serverFetch } from "@/app/lib/api-server"
import { loadPackageFilters } from "@/app/lib/packages"
import { requireRole } from "@/app/lib/session"
import type { ManagerPackageDetail } from "@/app/lib/types"
import { PageHeader } from "@/components/dashboard/page-header"
import { BackLink } from "@/components/manager/back-link"
import { PackageForm } from "@/components/manager/package-form"

export const metadata: Metadata = { title: "Edit package" }

export default async function EditPackagePage({
  params,
}: PageProps<"/dashboard/manager/packages/[id]/edit">) {
  await requireRole("Catering Manager")
  const { id } = await params
  const [result, { categories }] = await Promise.all([
    serverFetch<{ package: ManagerPackageDetail }>(
      `/api/manager/packages/${id}`,
      {
        auth: true,
      }
    ),
    loadPackageFilters(),
  ])
  // 400 is a malformed id; 404 is missing, removed or another caterer's package.
  if (!result.ok && (result.status === 400 || result.status === 404)) notFound()
  if (!result.ok)
    throw new Error(`Package request failed with status ${result.status}`)

  return (
    <>
      <BackLink />
      <PageHeader
        title={`Edit ${result.data.package.name}`}
        description="Changes show on Caterly as soon as you save."
      />
      <div className="mt-8">
        <PackageForm
          pkg={result.data.package}
          categories={categories.toSorted((a, b) =>
            a.name.localeCompare(b.name)
          )}
        />
      </div>
    </>
  )
}
