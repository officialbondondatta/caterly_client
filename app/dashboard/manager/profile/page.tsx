import type { Metadata } from "next"
import { serverFetch } from "@/app/lib/api-server"
import { requireRole } from "@/app/lib/session"
import { PageHeader } from "@/components/dashboard/page-header"
import { AccountCard } from "@/components/profile/account-card"
import { BusinessForm, type Business } from "@/components/profile/business-form"
import { ProfileForm } from "@/components/profile/profile-form"

export const metadata: Metadata = { title: "Business profile" }

export default async function ManagerProfilePage() {
  const user = await requireRole("Catering Manager")
  // Business fields live on the user record but aren't part of the session.
  const result = await serverFetch<{
    user: Business & { phone?: string | null }
  }>("/api/profile", { auth: true })
  if (!result.ok)
    throw new Error(`Profile request failed with status ${result.status}`)
  const profile = result.data.user

  return (
    <>
      <PageHeader
        title="Business profile"
        description="Your business details and your own contact details."
      />
      <div className="mt-8 grid items-start gap-6 *:min-w-0 xl:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <BusinessForm business={profile} />
          <ProfileForm user={{ ...user, phone: profile.phone ?? user.phone }} />
        </div>
        <AccountCard
          user={user}
          note="Caterer accounts are set up by Caterly. Your packages, prices and menus are managed from My packages."
        />
      </div>
    </>
  )
}
