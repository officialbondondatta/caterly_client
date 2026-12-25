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

type AdminPackage = ManagerPackageDetail & {
  isArchived?: boolean
  manager?: { businessName?: string; name: string }
}

export default async function AdminEditPackagePage({
  params,
}: PageProps<"/dashboard/admin/packages/[id]/edit">) {
  await requireRole("Admin")
  const { id } = await params
  const [result, { categories }] = await Promise.all([
    serverFetch<{ package: AdminPackage }>(`/api/admin/packages/${id}`, {
      auth: true,
    }),
    loadPackageFilters(),
  ])
  if (!result.ok && (result.status === 400 || result.status === 404)) notFound()
  if (!result.ok)
    throw new Error(`Package request failed with status ${result.status}`)
  const pkg = result.data.package
  // Removed packages only exist for past booking records.
  if (pkg.isArchived) notFound()
  const business = pkg.manager?.businessName ?? pkg.manager?.name

  return (
    <>
      <BackLink href="/dashboard/admin/packages" label="Packages" />
      <PageHeader
        title={`Edit ${pkg.name}`}
        description={`${business ? `Listed by ${business}. ` : ""}Fix wrong or misleading details here. Past bookings keep the details they were booked with.`}
      />
      <div className="mt-8">
        <PackageForm
          pkg={pkg}
          saveUrl={`/api/admin/packages/${pkg._id}`}
          doneHref="/dashboard/admin/packages"
          categories={categories.toSorted((a, b) =>
            a.name.localeCompare(b.name)
          )}
        />
      </div>
    </>
  )
}
