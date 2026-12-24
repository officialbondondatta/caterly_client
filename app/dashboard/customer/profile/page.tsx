import type { Metadata } from "next"
import Link from "next/link"
import { requireRole } from "@/app/lib/session"
import { PageHeader } from "@/components/dashboard/page-header"
import { AccountCard } from "@/components/profile/account-card"
import { ProfileForm } from "@/components/profile/profile-form"

export const metadata: Metadata = { title: "Profile" }

export default async function CustomerProfilePage() {
  const user = await requireRole("Customer")
  return (
    <>
      <PageHeader
        title="Profile"
        description="Your name, photo and phone number. Caterers see these on your booking requests."
      />
      <div className="mt-8 grid items-start gap-6 *:min-w-0 xl:grid-cols-[1fr_20rem]">
        <ProfileForm user={user} />
        <AccountCard
          user={user}
          note={
            <>
              Want to sell catering on Caterly?{" "}
              <Link
                href="/contact?topic=partner"
                className="font-semibold text-terracotta hover:underline"
              >
                Send us a message
              </Link>{" "}
              and we will set up a caterer account.
            </>
          }
        />
      </div>
    </>
  )
}
