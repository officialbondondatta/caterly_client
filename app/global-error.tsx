"use client"

import "./globals.css"
import Link from "next/link"
import { CookingPot } from "lucide-react"
import { StatusPage } from "@/components/status-page"
import { Button } from "@/components/ui/button"

// Replaces the root layout when it fails, so it brings its own html and body.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground antialiased">
        <title>Something went wrong | Caterly</title>
        <StatusPage
          icon={CookingPot}
          title="Caterly didn't load"
          className="min-h-screen"
          actions={
            <>
              <Button onClick={() => retry()}>Try again</Button>
              <Link href="/" className="self-center px-4 font-semibold text-terracotta hover:underline">
                Go home
              </Link>
            </>
          }
        >
          <p>Something went wrong on our side. Try again in a moment.</p>
        </StatusPage>
      </body>
    </html>
  )
}
