"use client"

import { authClient } from "./auth-client"

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown
  ) {
    super(message)
  }
}

let cached: { token: string; exp: number } | null = null

function expiryOf(token: string) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0
  } catch {
    return 0
  }
}

// Reuses the JWT until 30s before it expires, so most requests skip the extra round trip.
export async function getToken(): Promise<string | null> {
  if (cached && cached.exp - 30_000 > Date.now()) return cached.token
  const { data } = await authClient.token()
  if (!data?.token) {
    cached = null
    return null
  }
  cached = { token: data.token, exp: expiryOf(data.token) }
  return data.token
}

export function clearToken() {
  cached = null
}

type Options = Omit<RequestInit, "body"> & {
  body?: unknown
  auth?: boolean
  query?: Record<string, string | number | boolean | undefined | null>
}

export async function api<T = unknown>(path: string, options: Options = {}): Promise<T> {
  const { body, auth = true, query, headers, ...rest } = options
  const url = new URL(path, API_URL)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value))
  }

  const finalHeaders = new Headers(headers)
  if (body !== undefined) finalHeaders.set("Content-Type", "application/json")
  if (auth) {
    const token = await getToken()
    if (token) finalHeaders.set("Authorization", `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(url, {
      ...rest,
      headers: finalHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.", 0)
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401) clearToken()
    throw new ApiError(
      data?.message ?? "Something went wrong. Please try again.",
      response.status,
      data?.errors
    )
  }
  return data as T
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again."
}
