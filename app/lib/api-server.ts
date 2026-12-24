import "server-only"
import { headers } from "next/headers"
import { auth } from "./auth"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5050"

export async function getServerSession() {
  return auth.api.getSession({ headers: await headers() })
}

type Options = {
  method?: "GET" | "POST" | "PATCH"
  body?: unknown
  auth?: boolean
  query?: Record<string, string | number | undefined | null>
  revalidate?: number
}

export type ServerResult<T> =
  { ok: true; data: T } | { ok: false; status: number; message?: string } // status 0 means the API could not be reached

// Like serverApi, but keeps the status so a page can tell "not found" from "API down".
export async function serverFetch<T = unknown>(
  path: string,
  {
    method = "GET",
    body,
    auth: withAuth = false,
    query,
    revalidate = 60,
  }: Options = {}
): Promise<ServerResult<T>> {
  const url = new URL(path, API_URL)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "")
      url.searchParams.set(key, String(value))
  }

  const requestHeaders = new Headers()
  if (body !== undefined) requestHeaders.set("Content-Type", "application/json")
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
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      // Signed-in requests and writes are never cached.
      ...(withAuth || method !== "GET"
        ? { cache: "no-store" as const }
        : { next: { revalidate } }),
    })
    if (!response.ok) {
      const data = await response.json().catch(() => null)
      return { ok: false, status: response.status, message: data?.message }
    }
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
