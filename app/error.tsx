"use client"

import Link from "next/link"
import { CookingPot } from "lucide-react"
import { StatusPage } from "@/components/status-page"
import { Button, buttonVariants } from "@/components/ui/button"

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null
  return (
    <StatusPage
      icon={CookingPot}
      title="Something went wrong"
      actions={
        <>
          <Button onClick={() => retry()}>Try again</Button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Go home
          </Link>
        </>
      }
    >
      <p>This page didn&apos;t load. Try again, and if it keeps happening, come back in a few minutes.</p>
      {digest && <p className="mt-3 font-mono text-xs">Error ref: {digest}</p>}
    </StatusPage>
  )
}
