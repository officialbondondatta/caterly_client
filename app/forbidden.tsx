import type { Metadata } from "next"
import Link from "next/link"
import { LockKeyhole } from "lucide-react"
import { StatusPage } from "@/components/status-page"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "No access" }

export default function Forbidden() {
  return (
    <StatusPage
      code="403"
      icon={LockKeyhole}
      title="You don't have access to this page"
      actions={
        <>
          <Link href="/dashboard" className={buttonVariants()}>
            Go to my dashboard
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Go home
          </Link>
        </>
      }
    >
      <p>This part of Caterly is for a different account type. If your role changed recently, log out and log in again.</p>
    </StatusPage>
  )
}
