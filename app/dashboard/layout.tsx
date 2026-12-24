import { requireUser } from "@/app/lib/session"
import { DashboardSidebar, DashboardTabs } from "@/components/dashboard/sidebar"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireUser()

  return (
    <div className="min-h-[calc(100svh-4.5rem)] bg-linear-to-b from-oat/40 to-background">
      <div className="mx-auto flex w-full max-w-7xl gap-8 px-5 pt-6 pb-28 sm:px-8 lg:pt-10">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24">
            <DashboardSidebar
              user={{
                name: user.name,
                email: user.email,
                image: user.image,
                role: user.role,
              }}
            />
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <DashboardTabs role={user.role} />
          {children}
        </div>
      </div>
    </div>
  )
}
