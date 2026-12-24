import type { Metadata } from "next"
import { loadPackageFilters } from "@/app/lib/packages"
import { requireRole } from "@/app/lib/session"
import { PageHeader } from "@/components/dashboard/page-header"
import { BackLink } from "@/components/manager/back-link"
import { PackageForm } from "@/components/manager/package-form"

export const metadata: Metadata = { title: "New package" }

export default async function NewPackagePage() {
  await requireRole("Catering Manager")
  const { categories } = await loadPackageFilters()
  return (
    <>
      <BackLink />
      <PageHeader
        title="New package"
        description="Customers see the price per guest, the minimum guest count and the full menu before they book."
      />
      <div className="mt-8">
        <PackageForm
          categories={categories.toSorted((a, b) =>
            a.name.localeCompare(b.name)
          )}
        />
      </div>
    </>
  )
}
