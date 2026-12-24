"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Search, SlidersHorizontal, X } from "lucide-react"
import { bdt, count } from "@/app/lib/format"
import {
  SORT_OPTIONS,
  withFilter,
  type PackageQuery,
  type PackageSort,
} from "@/app/lib/package-query"
import type { Category } from "@/app/lib/types"
import { Button } from "@/components/ui/button"
import { CategoryIcon } from "@/components/categories/category-icon"
import { cn } from "@/lib/utils"

const field =
  "h-11 w-full rounded-full border border-border bg-card px-4 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"

function useNavigate() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const go = (href: string) =>
    startTransition(() => router.push(href, { scroll: false }))
  return { go, pending }
}

export function PackageToolbar({ query }: { query: PackageQuery }) {
  const { go, pending } = useNavigate()

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <form
        role="search"
        className="flex flex-1 items-center gap-2 rounded-full border border-border bg-card p-1.5 shadow-sm shadow-espresso/5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20"
        onSubmit={(e) => {
          e.preventDefault()
          const value = String(
            new FormData(e.currentTarget).get("search") ?? ""
          ).trim()
          go(withFilter(query, { search: value || undefined }))
        }}
      >
        <Search
          aria-hidden
          size={18}
          className="ml-3 shrink-0 text-muted-foreground"
        />
        <label htmlFor="package-search" className="sr-only">
          Search packages by name
        </label>
        <input
          id="package-search"
          name="search"
          type="search"
          maxLength={80}
          defaultValue={query.search}
          placeholder="Search by package name"
          className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        <Button type="submit" size="sm" disabled={pending}>
          Search
        </Button>
      </form>

      <label className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <span className="shrink-0">Sort by</span>
        <select
          value={query.sort}
          disabled={pending}
          onChange={(e) =>
            go(withFilter(query, { sort: e.target.value as PackageSort }))
          }
          className={cn(
            field,
            "cursor-pointer pr-9 font-semibold text-foreground sm:w-52"
          )}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}

export function PackageFilters({
  query,
  categories,
  range,
}: {
  query: PackageQuery
  categories: Category[]
  range: { min: number; max: number } | null
}) {
  const { go, pending } = useNavigate()
  const [open, setOpen] = useState(false)
  const [priceError, setPriceError] = useState("")
  const active =
    Number(!!query.category) +
    Number(query.minPrice !== undefined || query.maxPrice !== undefined)

  return (
    <div>
      <Button
        variant="outline"
        className="w-full @4xl/browser:hidden"
        aria-expanded={open}
        aria-controls="package-filters"
        onClick={() => setOpen((v) => !v)}
      >
        <SlidersHorizontal aria-hidden />
        {open ? "Hide filters" : "Show filters"}
        {active > 0 && (
          <span className="grid size-5 place-items-center rounded-full bg-terracotta text-xs text-primary-foreground">
            {active}
          </span>
        )}
      </Button>

      <div
        id="package-filters"
        className={cn(
          "mt-4 space-y-6 rounded-3xl border border-border bg-card p-5 @4xl/browser:mt-0 @4xl/browser:block",
          open ? "block" : "hidden"
        )}
      >
        <section aria-labelledby="filter-occasion">
          <h2
            id="filter-occasion"
            className="font-heading text-lg font-semibold"
          >
            Occasion
          </h2>
          <ul className="mt-3 space-y-1">
            <li>
              <CategoryLink
                href={withFilter(query, { category: undefined })}
                active={!query.category}
              >
                <CategoryIcon name="utensils" size={16} className="shrink-0" />
                <span className="flex-1">All occasions</span>
              </CategoryLink>
            </li>
            {categories.map((c) => (
              <li key={c._id}>
                <CategoryLink
                  href={withFilter(query, { category: c.slug })}
                  active={query.category === c.slug}
                >
                  <CategoryIcon name={c.icon} size={16} className="shrink-0" />
                  <span className="flex-1 truncate">
                    {c.name.replace(/ Catering$/, "")}
                  </span>
                  <span className="text-xs tabular-nums opacity-70">
                    {count(c.packageCount)}
                  </span>
                </CategoryLink>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="filter-price"
          className="border-t border-border pt-5"
        >
          <h2 id="filter-price" className="font-heading text-lg font-semibold">
            Price per guest
          </h2>
          {range && range.max > 0 && (
            <p className="mt-1 text-sm text-muted-foreground">
              Packages run from {bdt(range.min)} to {bdt(range.max)}.
            </p>
          )}
          <form
            key={`${query.minPrice}-${query.maxPrice}`}
            className="mt-3"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              const read = (name: string) => {
                const raw = String(data.get(name) ?? "").trim()
                return raw === ""
                  ? undefined
                  : Math.max(0, Math.round(Number(raw)))
              }
              const minPrice = read("minPrice")
              const maxPrice = read("maxPrice")
              if (Number.isNaN(minPrice) || Number.isNaN(maxPrice)) {
                setPriceError("Enter prices as whole numbers.")
                return
              }
              if (
                minPrice !== undefined &&
                maxPrice !== undefined &&
                minPrice > maxPrice
              ) {
                setPriceError("The minimum is higher than the maximum.")
                return
              }
              setPriceError("")
              go(withFilter(query, { minPrice, maxPrice }))
            }}
          >
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs font-semibold text-muted-foreground">
                Min (BDT)
                <input
                  name="minPrice"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={50}
                  defaultValue={query.minPrice}
                  placeholder="Any"
                  aria-invalid={!!priceError}
                  aria-describedby={priceError ? "price-error" : undefined}
                  className={cn(field, "mt-1 rounded-2xl px-3 text-foreground")}
                />
              </label>
              <label className="text-xs font-semibold text-muted-foreground">
                Max (BDT)
                <input
                  name="maxPrice"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={50}
                  defaultValue={query.maxPrice}
                  placeholder="Any"
                  aria-invalid={!!priceError}
                  aria-describedby={priceError ? "price-error" : undefined}
                  className={cn(field, "mt-1 rounded-2xl px-3 text-foreground")}
                />
              </label>
            </div>
            {priceError && (
              <p
                id="price-error"
                role="alert"
                className="mt-2 text-sm font-semibold text-destructive"
              >
                {priceError}
              </p>
            )}
            <div className="mt-3 flex gap-2">
              <Button
                type="submit"
                size="sm"
                className="flex-1"
                disabled={pending}
              >
                Apply
              </Button>
              {(query.minPrice !== undefined ||
                query.maxPrice !== undefined) && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={pending}
                  onClick={() => {
                    setPriceError("")
                    go(
                      withFilter(query, {
                        minPrice: undefined,
                        maxPrice: undefined,
                      })
                    )
                  }}
                >
                  <X aria-hidden />
                  Clear
                </Button>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}

function CategoryLink({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-2xl px-3 py-2 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        active
          ? "bg-terracotta text-primary-foreground"
          : "text-foreground hover:bg-secondary"
      )}
    >
      {children}
    </Link>
  )
}
