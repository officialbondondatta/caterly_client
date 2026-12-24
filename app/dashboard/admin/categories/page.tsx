import type { Metadata } from "next"
import { serverApi } from "@/app/lib/api-server"
import { requireRole } from "@/app/lib/session"
import type { Category } from "@/app/lib/types"
import { CategoryManager } from "@/components/admin/category-manager"
import { EmptyList } from "@/components/admin/list-filters"
import { PageHeader } from "@/components/dashboard/page-header"

export const metadata: Metadata = { title: "Categories" }

export default async function AdminCategoriesPage() {
  await requireRole("Admin")
  // Sent with auth so the list is never cached and edits show after a refresh.
  const data = await serverApi<{ categories: Category[] }>("/api/categories", {
    auth: true,
  })

  return (
    <>
      <PageHeader
        title="Categories"
        description="The event types customers browse by. Each package belongs to one."
      />
      <div className="mt-8">
        {data ? (
          <CategoryManager categories={data.categories} />
        ) : (
          <EmptyList>
            Categories couldn&apos;t be loaded. Refresh the page to try again.
          </EmptyList>
        )}
      </div>
    </>
  )
}
