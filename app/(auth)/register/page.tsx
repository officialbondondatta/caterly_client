import { AuthForm } from "../auth-form"

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  return <AuthForm register googleError={Boolean((await searchParams).error)} />
}
