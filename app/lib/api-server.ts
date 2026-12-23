import "server-only"
import { headers } from "next/headers"
import { auth } from "./auth"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

export async function getServerSession() {
  return auth.api.getSession({ headers: await headers() })
}

type Options = {
  auth?: boolean
  query?: Record<string, string | number | undefined | null>
  revalidate?: number
}

// For server components. Returns null instead of throwing so pages can show an error state.
export async function serverApi<T = unknown>(
  path: string,
  { auth: withAuth = false, query, revalidate = 60 }: Options = {}
): Promise<T | null> {
  const url = new URL(path, API_URL)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value))
  }

  const requestHeaders = new Headers()
  if (withAuth) {
    try {
      const { token } = await auth.api.getToken({ headers: await headers() })
      requestHeaders.set("Authorization", `Bearer ${token}`)
    } catch {
      return null
    }
  }

  try {
    const response = await fetch(url, {
      headers: requestHeaders,
      ...(withAuth ? { cache: "no-store" as const } : { next: { revalidate } }),
    })
    if (!response.ok) return null
    return (await response.json()) as T
  } catch {
    return null
  }
}
