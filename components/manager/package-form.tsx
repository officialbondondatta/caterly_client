"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { ApiError, api, errorMessage } from "@/app/lib/api"
import { bdt } from "@/app/lib/format"
import {
  MENU_CATEGORIES,
  type Category,
  type ManagerPackageDetail,
  type MenuCategory,
} from "@/app/lib/types"
import { Button, buttonVariants } from "@/components/ui/button"
import { ImageUpload } from "@/components/ui/image-upload"
import { cn } from "@/lib/utils"

const input =
  "mt-2 block w-full rounded-xl border border-input bg-card px-4 py-3 text-foreground transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none aria-invalid:border-destructive"

const MIN_ITEMS = 3
const MAX_ITEMS = 40
const MAX_GALLERY = 4

type Item = {
  key: string
  _id?: string
  name: string
  description: string
  category: MenuCategory | ""
  image: string | null
}

type Values = {
  name: string
  categoryId: string
  description: string
  additionalInfo: string
  pricePerPerson: string
  minGuests: string
  image: string | null
  gallery: string[]
  menuItems: Item[]
}

// Keys match the API's error paths, e.g. "menuItems.2.name".
type Errors = Record<string, string>

let nextKey = 0
const newItem = (category: MenuCategory | "" = ""): Item => ({
  key: `new-${nextKey++}`,
  name: "",
  description: "",
  category,
  image: null,
})

function initialValues(pkg?: ManagerPackageDetail): Values {
  if (!pkg) {
    return {
      name: "",
      categoryId: "",
      description: "",
      additionalInfo: "",
      pricePerPerson: "",
      minGuests: "",
      image: null,
      gallery: [],
      menuItems: [
        newItem("Main Course"),
        newItem("Side Dish"),
        newItem("Dessert"),
      ],
    }
  }
  return {
    name: pkg.name,
    categoryId: pkg.categoryId,
    description: pkg.description,
    additionalInfo: pkg.additionalInfo ?? "",
    pricePerPerson: String(pkg.pricePerPerson),
    minGuests: String(pkg.minGuests),
    image: pkg.image,
    gallery: pkg.gallery ?? [],
    menuItems: pkg.menuItems.map((m) => ({
      key: m._id,
      _id: m._id,
      name: m.name,
      description: m.description ?? "",
      category: m.category,
      image: m.image ?? null,
    })),
  }
}

// Same rules as the API's package validator.
function validate(v: Values): Errors {
  const e: Errors = {}
  const name = v.name.trim()
  if (name.length < 3) e.name = "Package name must be at least 3 characters."
  else if (name.length > 100) e.name = "Keep the name under 100 characters."
  if (!v.categoryId) e.categoryId = "Choose an occasion."
  const description = v.description.trim()
  if (description.length < 20)
    e.description = "Description must be at least 20 characters."
  else if (description.length > 600)
    e.description = "Keep the description under 600 characters."
  if (v.additionalInfo.trim().length > 1000)
    e.additionalInfo = "Keep additional info under 1000 characters."

  const price = Number(v.pricePerPerson)
  if (!v.pricePerPerson) e.pricePerPerson = "Enter a price per guest."
  else if (!Number.isInteger(price)) e.pricePerPerson = "Use a whole number."
  else if (price < 50) e.pricePerPerson = "At least 50 BDT per guest."
  else if (price > 100000) e.pricePerPerson = "That price looks too high."

  const guests = Number(v.minGuests)
  if (!v.minGuests) e.minGuests = "Enter the minimum guest count."
  else if (!Number.isInteger(guests)) e.minGuests = "Use a whole number."
  else if (guests < 10) e.minGuests = "At least 10 guests."
  else if (guests > 5000) e.minGuests = "No more than 5000 guests."

  if (!v.image) e.image = "Upload a cover photo."

  if (v.menuItems.length < MIN_ITEMS)
    e.menuItems = `Add at least ${MIN_ITEMS} menu items.`
  v.menuItems.forEach((item, i) => {
    if (item.name.trim().length < 2)
      e[`menuItems.${i}.name`] = "Enter a dish name."
    if (item.description.trim().length < 5)
      e[`menuItems.${i}.description`] = "Add a short description."
    else if (item.description.trim().length > 200)
      e[`menuItems.${i}.description`] = "Keep it under 200 characters."
    if (!item.category) e[`menuItems.${i}.category`] = "Choose a course."
  })
  return e
}

// Admins reuse this form to correct a caterer's package, with their own save URL and return page.
export function PackageForm({
  categories,
  pkg,
  saveUrl,
  doneHref = "/dashboard/manager/packages",
}: {
  categories: Category[]
  pkg?: ManagerPackageDetail
  saveUrl?: string
  doneHref?: string
}) {
  const router = useRouter()
  const [values, setValues] = useState(() => initialValues(pkg))
  const [errors, setErrors] = useState<Errors>({})
  const [uploads, setUploads] = useState(0)
  const [saving, setSaving] = useState(false)
  const editing = !!pkg

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) {
      setErrors((e) =>
        Object.fromEntries(Object.entries(e).filter(([k]) => k !== key))
      )
    }
  }
  const setItem = (index: number, change: Partial<Item>) => {
    setValues((v) => ({
      ...v,
      menuItems: v.menuItems.map((item, i) =>
        i === index ? { ...item, ...change } : item
      ),
    }))
    const keys = Object.keys(change).map((k) => `menuItems.${index}.${k}`)
    if (keys.some((k) => errors[k])) {
      setErrors((e) =>
        Object.fromEntries(Object.entries(e).filter(([k]) => !keys.includes(k)))
      )
    }
  }
  const onBusy = (busy: boolean) => setUploads((n) => n + (busy ? 1 : -1))

  const fieldProps = (key: keyof Values) => ({
    id: `pkg-${key}`,
    "aria-invalid": !!errors[key] || undefined,
    "aria-describedby": errors[key] ? `pkg-${key}-error` : undefined,
  })

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) {
      toast.error("Check the highlighted fields.")
      document
        .querySelector<HTMLElement>("[aria-invalid=true], [data-error=true]")
        ?.focus()
      return
    }

    setSaving(true)
    const body = {
      name: values.name.trim(),
      categoryId: values.categoryId,
      description: values.description.trim(),
      additionalInfo: values.additionalInfo.trim(),
      pricePerPerson: Number(values.pricePerPerson),
      minGuests: Number(values.minGuests),
      image: values.image,
      gallery: values.gallery,
      menuItems: values.menuItems.map(
        ({ _id, name, description, category, image }) => ({
          ...(_id ? { _id } : {}),
          name: name.trim(),
          description: description.trim(),
          category,
          image,
        })
      ),
    }
    try {
      const data = await api<{ message: string }>(
        saveUrl ??
          (editing
            ? `/api/manager/packages/${pkg._id}`
            : "/api/manager/packages"),
        { method: editing ? "PATCH" : "POST", body }
      )
      toast.success(data.message)
      router.push(doneHref)
      router.refresh()
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.details &&
        typeof error.details === "object"
      ) {
        setErrors(error.details as Errors)
      }
      toast.error(errorMessage(error))
      setSaving(false)
    }
  }

  const price = Number(values.pricePerPerson)
  const guests = Number(values.minGuests)
  const busy = saving || uploads > 0

  return (
    <form
      noValidate
      onSubmit={submit}
      className="grid gap-6 *:min-w-0 xl:grid-cols-[1fr_20rem]"
    >
      <div className="space-y-6">
        <Section title="The basics">
          <div className="grid gap-5 *:min-w-0 sm:grid-cols-2">
            <Field
              label="Package name"
              error={errors.name}
              id="pkg-name"
              className="sm:col-span-2"
            >
              <input
                {...fieldProps("name")}
                value={values.name}
                onChange={(e) => set("name", e.target.value)}
                maxLength={100}
                placeholder="Office Lunch Box"
                className={input}
              />
            </Field>
            <Field
              label="Occasion"
              error={errors.categoryId}
              id="pkg-categoryId"
            >
              <select
                {...fieldProps("categoryId")}
                value={values.categoryId}
                onChange={(e) => set("categoryId", e.target.value)}
                className={cn(input, "cursor-pointer")}
              >
                <option value="" disabled>
                  Choose one
                </option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Description"
              hint={`${values.description.trim().length} / 600`}
              error={errors.description}
              id="pkg-description"
              className="sm:col-span-2"
            >
              <textarea
                {...fieldProps("description")}
                value={values.description}
                onChange={(e) => set("description", e.target.value)}
                rows={4}
                placeholder="What the package includes, who it suits and how it is served."
                className={cn(input, "resize-y")}
              />
            </Field>
            <Field
              label="Good to know"
              hint="Optional"
              error={errors.additionalInfo}
              id="pkg-additionalInfo"
              className="sm:col-span-2"
            >
              <textarea
                {...fieldProps("additionalInfo")}
                value={values.additionalInfo}
                onChange={(e) => set("additionalInfo", e.target.value)}
                rows={3}
                placeholder="Delivery area, setup time, serving staff, what the customer needs to provide."
                className={cn(input, "resize-y")}
              />
            </Field>
          </div>
        </Section>

        <Section
          title="Photos"
          description="A cover photo and up to 4 more. JPG, PNG, WebP or AVIF, up to 5 MB each."
        >
          <div className="grid gap-4 *:min-w-0 sm:grid-cols-[2fr_3fr]">
            <div
              data-error={!!errors.image || undefined}
              tabIndex={errors.image ? -1 : undefined}
            >
              <p className="mb-2 text-sm font-semibold">Cover photo</p>
              <ImageUpload
                folder="packages"
                label="Cover photo"
                value={values.image}
                onChange={(url) => set("image", url)}
                onBusyChange={onBusy}
                error={errors.image}
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">
                More photos{" "}
                <span className="font-normal text-muted-foreground">
                  ({values.gallery.length} of {MAX_GALLERY})
                </span>
              </p>
              <div className="grid grid-cols-2 gap-3 *:min-w-0">
                {values.gallery.map((url, i) => (
                  <ImageUpload
                    key={url}
                    folder="packages"
                    label="Photo"
                    value={url}
                    onBusyChange={onBusy}
                    onChange={(next) =>
                      set(
                        "gallery",
                        next
                          ? values.gallery.map((g, j) => (j === i ? next : g))
                          : values.gallery.filter((_, j) => j !== i)
                      )
                    }
                  />
                ))}
                {values.gallery.length < MAX_GALLERY && (
                  <ImageUpload
                    key={`add-${values.gallery.length}`}
                    folder="packages"
                    label="Add photo"
                    value={null}
                    onBusyChange={onBusy}
                    onChange={(url) =>
                      url && set("gallery", [...values.gallery, url])
                    }
                  />
                )}
              </div>
              {errors.gallery && (
                <p role="alert" className="mt-1.5 text-xs text-destructive">
                  {errors.gallery}
                </p>
              )}
            </div>
          </div>
        </Section>

        <Section
          title="Menu"
          description={`What every guest gets. At least ${MIN_ITEMS} dishes, up to ${MAX_ITEMS}.`}
        >
          {errors.menuItems && (
            <p
              role="alert"
              className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
            >
              {errors.menuItems}
            </p>
          )}
          <ol className="space-y-4">
            {values.menuItems.map((item, i) => {
              const err = (k: string) => errors[`menuItems.${i}.${k}`]
              const id = (k: string) => `item-${item.key}-${k}`
              return (
                <li
                  key={item.key}
                  className="rounded-2xl border border-border bg-background/60 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-bold text-muted-foreground">
                      Dish {i + 1}
                    </p>
                    <button
                      type="button"
                      disabled={values.menuItems.length <= MIN_ITEMS}
                      onClick={() => {
                        set(
                          "menuItems",
                          values.menuItems.filter((_, j) => j !== i)
                        )
                        setErrors((e) =>
                          Object.fromEntries(
                            Object.entries(e).filter(
                              ([k]) => !k.startsWith("menuItems.")
                            )
                          )
                        )
                      }}
                      title={
                        values.menuItems.length <= MIN_ITEMS
                          ? `A package needs at least ${MIN_ITEMS} dishes`
                          : undefined
                      }
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:pointer-events-none disabled:opacity-40"
                    >
                      <Trash2 aria-hidden size={14} />
                      Remove
                    </button>
                  </div>
                  <div className="mt-3 flex flex-col gap-4 sm:flex-row">
                    <ImageUpload
                      className="w-28 shrink-0"
                      aspect="aspect-square"
                      folder="menu-items"
                      label="Dish photo"
                      value={item.image}
                      onBusyChange={onBusy}
                      onChange={(url) => setItem(i, { image: url })}
                      error={err("image")}
                    />
                    <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-[1fr_11rem]">
                      <Field label="Dish" error={err("name")} id={id("name")}>
                        <input
                          id={id("name")}
                          value={item.name}
                          onChange={(e) => setItem(i, { name: e.target.value })}
                          maxLength={80}
                          placeholder="Chicken roast"
                          aria-invalid={!!err("name") || undefined}
                          className={input}
                        />
                      </Field>
                      <Field
                        label="Course"
                        error={err("category")}
                        id={id("category")}
                      >
                        <select
                          id={id("category")}
                          value={item.category}
                          onChange={(e) =>
                            setItem(i, {
                              category: e.target.value as MenuCategory,
                            })
                          }
                          aria-invalid={!!err("category") || undefined}
                          className={cn(input, "cursor-pointer")}
                        >
                          <option value="" disabled>
                            Choose one
                          </option>
                          {MENU_CATEGORIES.map((c) => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                      </Field>
                      <Field
                        label="Description"
                        error={err("description")}
                        id={id("description")}
                        className="sm:col-span-2"
                      >
                        <input
                          id={id("description")}
                          value={item.description}
                          onChange={(e) =>
                            setItem(i, { description: e.target.value })
                          }
                          maxLength={200}
                          placeholder="Quarter chicken in a mild, buttery gravy"
                          aria-invalid={!!err("description") || undefined}
                          className={input}
                        />
                      </Field>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            disabled={values.menuItems.length >= MAX_ITEMS}
            onClick={() => set("menuItems", [...values.menuItems, newItem()])}
          >
            <Plus aria-hidden />
            Add a dish
          </Button>
        </Section>
      </div>

      <aside className="space-y-6 xl:sticky xl:top-24 xl:self-start">
        <Section title="Pricing">
          <div className="grid gap-5 *:min-w-0 sm:grid-cols-2 xl:grid-cols-1">
            <Field
              label="Price per guest (BDT)"
              error={errors.pricePerPerson}
              id="pkg-pricePerPerson"
            >
              <input
                {...fieldProps("pricePerPerson")}
                type="number"
                inputMode="numeric"
                min={50}
                value={values.pricePerPerson}
                onChange={(e) => set("pricePerPerson", e.target.value)}
                placeholder="650"
                className={input}
              />
            </Field>
            <Field
              label="Minimum guests"
              error={errors.minGuests}
              id="pkg-minGuests"
            >
              <input
                {...fieldProps("minGuests")}
                type="number"
                inputMode="numeric"
                min={10}
                value={values.minGuests}
                onChange={(e) => set("minGuests", e.target.value)}
                placeholder="50"
                className={input}
              />
            </Field>
          </div>
          {price > 0 && guests > 0 && (
            <p className="mt-4 rounded-xl bg-secondary p-3 text-sm text-muted-foreground">
              The smallest booking comes to{" "}
              <span className="font-semibold text-foreground">
                {bdt(price * guests)}
              </span>
              .
            </p>
          )}
          {editing && (
            <p className="mt-4 text-xs text-muted-foreground">
              A new price only applies to new bookings. Existing bookings keep
              the price they were made at.
            </p>
          )}
        </Section>

        <div className="flex flex-col gap-3">
          <Button type="submit" disabled={busy} className="w-full">
            {saving
              ? "Saving…"
              : uploads > 0
                ? "Waiting for uploads…"
                : editing
                  ? "Save changes"
                  : "Create package"}
          </Button>
          <Link
            href={doneHref}
            className={buttonVariants({
              variant: "ghost",
              className: "w-full",
            })}
          >
            Cancel
          </Link>
        </div>
      </aside>
    </form>
  )
}

function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      <div className="mt-5">{children}</div>
    </section>
  )
}

function Field({
  id,
  label,
  hint,
  error,
  className,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm font-semibold"
      >
        {label}
        {hint && (
          <span className="text-xs font-normal text-muted-foreground">
            {hint}
          </span>
        )}
      </label>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  )
}
