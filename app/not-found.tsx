import type { Metadata } from "next"
import Link from "next/link"
import { Soup } from "lucide-react"
import { StatusPage } from "@/components/status-page"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      icon={Soup}
      title="This page isn't on the menu"
      actions={
        <>
          <Link href="/packages" className={buttonVariants()}>
            Browse packages
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Go home
          </Link>
        </>
      }
    >
      <p>The link may be old or the page was moved.</p>
    </StatusPage>
  )
}
