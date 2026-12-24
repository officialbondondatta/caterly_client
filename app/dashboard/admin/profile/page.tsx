import type { Metadata } from "next"
import { requireRole } from "@/app/lib/session"
import { PageHeader } from "@/components/dashboard/page-header"
import { AccountCard } from "@/components/profile/account-card"
import { ProfileForm } from "@/components/profile/profile-form"

export const metadata: Metadata = { title: "Profile" }

export default async function AdminProfilePage() {
  const user = await requireRole("Admin")
  return (
    <>
      <PageHeader
        title="Profile"
        description="Your name, photo and phone number."
      />
      <div className="mt-8 grid items-start gap-6 *:min-w-0 xl:grid-cols-[1fr_20rem]">
        <ProfileForm user={user} />
        <AccountCard
          user={user}
          note="Admins manage caterers, customers, packages, categories and reviews."
        />
      </div>
    </>
  )
}
