export const PAGE_SIZE = 6

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "popular", label: "Most booked" },
  { value: "price_asc", label: "Price, low to high" },
  { value: "price_desc", label: "Price, high to low" },
] as const

export type PackageSort = (typeof SORT_OPTIONS)[number]["value"]

export type PackageQuery = {
  search?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  sort: PackageSort
  page: number
  // Where the list lives: the public page or the customer dashboard.
  base?: string
}

type RawParams = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() || undefined

const price = (value: string | undefined) => {
  if (!value) return undefined
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined
}

// Bad values from a hand-edited URL fall back to defaults instead of erroring.
export function parsePackageQuery(params: RawParams, base?: string): PackageQuery {
  const sort = first(params.sort)
  const page = Number(first(params.page))
  let minPrice = price(first(params.minPrice))
  let maxPrice = price(first(params.maxPrice))
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    ;[minPrice, maxPrice] = [maxPrice, minPrice]
  }

  return {
    search: first(params.search)?.slice(0, 80),
    category: first(params.category),
    minPrice,
    maxPrice,
    sort: SORT_OPTIONS.some((o) => o.value === sort)
      ? (sort as PackageSort)
      : "newest",
    page: Number.isInteger(page) && page > 1 ? page : 1,
    base,
  }
}

// Builds the list URL and leaves out defaults so links stay short.
export function packagesHref(query: Partial<PackageQuery>) {
  const params = new URLSearchParams()
  if (query.search) params.set("search", query.search)
  if (query.category) params.set("category", query.category)
  if (query.minPrice !== undefined)
    params.set("minPrice", String(query.minPrice))
  if (query.maxPrice !== undefined)
    params.set("maxPrice", String(query.maxPrice))
  if (query.sort && query.sort !== "newest") params.set("sort", query.sort)
  if (query.page && query.page > 1) params.set("page", String(query.page))
  const qs = params.toString()
  const base = query.base ?? "/packages"
  return qs ? `${base}?${qs}` : base
}

// Changing any filter goes back to page 1.
export function withFilter(query: PackageQuery, change: Partial<PackageQuery>) {
  return packagesHref({ ...query, ...change, page: change.page ?? 1 })
}
