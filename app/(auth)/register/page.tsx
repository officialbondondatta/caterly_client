import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { homeFor, safeNext } from "@/app/lib/session"
import { AuthForm } from "../auth-form"

export const metadata: Metadata = { title: "Create an account" }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string | string[] }>
}) {
  const { error, next } = await searchParams
  const target = safeNext(next)
  // Someone already logged in goes where they were heading, or to their dashboard.
  const home = await homeFor()
  if (home) redirect(target ?? home)
  return <AuthForm register next={target} googleError={Boolean(error)} />
}
