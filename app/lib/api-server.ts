import "server-only"
import { headers } from "next/headers"
import { auth } from "./auth"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5050"

export async function getServerSession() {
  return auth.api.getSession({ headers: await headers() })
}

type Options = {
  auth?: boolean
  query?: Record<string, string | number | undefined | null>
  revalidate?: number
}

export type ServerResult<T> =
  { ok: true; data: T } | { ok: false; status: number } // status 0 means the API could not be reached

// Like serverApi, but keeps the status so a page can tell "not found" from "API down".
export async function serverFetch<T = unknown>(
  path: string,
  { auth: withAuth = false, query, revalidate = 60 }: Options = {}
): Promise<ServerResult<T>> {
  const url = new URL(path, API_URL)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "")
      url.searchParams.set(key, String(value))
  }

  const requestHeaders = new Headers()
  if (withAuth) {
    try {
      const { token } = await auth.api.getToken({ headers: await headers() })
      requestHeaders.set("Authorization", `Bearer ${token}`)
    } catch {
      return { ok: false, status: 401 }
    }
  }

  try {
    const response = await fetch(url, {
      headers: requestHeaders,
      ...(withAuth ? { cache: "no-store" as const } : { next: { revalidate } }),
    })
    if (!response.ok) return { ok: false, status: response.status }
    return { ok: true, data: (await response.json()) as T }
  } catch {
    return { ok: false, status: 0 }
  }
}

// For server components. Returns null instead of throwing so pages can show an error state.
export async function serverApi<T = unknown>(
  path: string,
  options?: Options
): Promise<T | null> {
  const result = await serverFetch<T>(path, options)
  return result.ok ? result.data : null
}
