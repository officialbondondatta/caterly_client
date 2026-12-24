"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { LoaderCircle, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/app/lib/api"
import type { Category } from "@/app/lib/types"
import { CategoryIcon } from "@/components/categories/category-icon"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { ImageUpload } from "@/components/ui/image-upload"
import { cn } from "@/lib/utils"

// Must match CATEGORY_ICONS on the server.
const ICONS = [
  "heart",
  "briefcase",
  "cake",
  "trees",
  "users",
  "utensils",
  "star",
  "sparkles",
] as const

const input =
  "mt-2 block w-full rounded-xl border border-input bg-card px-4 py-3 text-foreground transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none aria-invalid:border-destructive"

type Values = { name: string; description: string; icon: string }
type Errors = Partial<Record<"name" | "description" | "icon" | "image", string>>

function validate(v: Values, image: string | null): Errors {
  const errors: Errors = {}
  const name = v.name.trim()
  const description = v.description.trim()
  if (name.length < 3) errors.name = "Name must be at least 3 characters."
  else if (name.length > 60) errors.name = "Keep the name under 60 characters."
  if (description.length < 10)
    errors.description = "Description must be at least 10 characters."
  else if (description.length > 300)
    errors.description = "Keep the description under 300 characters."
  if (!ICONS.includes(v.icon as (typeof ICONS)[number]))
    errors.icon = "Choose an icon."
  if (!image) errors.image = "Upload a cover photo."
  return errors
}

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [editing, setEditing] = useState<Category | null>(null)
  const [removing, setRemoving] = useState<Category | null>(null)
  const [busy, setBusy] = useState(false)
  const router = useRouter()

  async function remove() {
    if (!removing) return
    setBusy(true)
    try {
      const data = await api<{ message: string }>(
        `/api/categories/${removing._id}`,
        { method: "DELETE" }
      )
      toast.success(data.message)
      if (editing?._id === removing._id) setEditing(null)
      setRemoving(null)
      router.refresh()
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid items-start gap-6 *:min-w-0 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4 *:min-w-0">
        {categories.map((c) => (
          <li
            key={c._id}
            className={cn(
              "flex flex-col overflow-hidden rounded-3xl border bg-card",
              editing?._id === c._id
                ? "border-terracotta ring-3 ring-terracotta/15"
                : "border-border"
            )}
          >
            {c.image && (
              <Image
                src={c.image}
                alt=""
                width={480}
                height={240}
                className="aspect-2/1 w-full object-cover"
              />
            )}
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-terracotta/10 text-terracotta">
                  <CategoryIcon name={c.icon} size={18} />
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-lg leading-snug font-semibold">
                    {c.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {c.packageCount}{" "}
                    {c.packageCount === 1 ? "package" : "packages"} open for
                    booking
                  </p>
                </div>
              </div>
              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground">
                {c.description}
              </p>
              <div className="mt-4 flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setEditing(c)
                    document
                      .getElementById("category-form")
                      ?.scrollIntoView({ behavior: "smooth", block: "nearest" })
                  }}
                >
                  <Pencil aria-hidden />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setRemoving(c)}
                  className="text-destructive hover:bg-destructive/10"
                >
                  <Trash2 aria-hidden />
                  Delete
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <CategoryForm
        key={editing?._id ?? "new"}
        category={editing}
        onDone={() => setEditing(null)}
      />

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Delete this category?"
        description={
          <>
            <span className="font-semibold text-foreground">
              {removing?.name}
            </span>{" "}
            will be deleted. A category can only be deleted when no package uses
            it, including paused and hidden ones.
          </>
        }
        confirmLabel="Delete category"
        destructive
        busy={busy}
        onConfirm={remove}
      />
    </div>
  )
}

function CategoryForm({
  category,
  onDone,
}: {
  category: Category | null
  onDone: () => void
}) {
  const router = useRouter()
  const [values, setValues] = useState<Values>({
    name: category?.name ?? "",
    description: category?.description ?? "",
    icon: category?.icon ?? "",
  })
  const [image, setImage] = useState<string | null>(category?.image ?? null)
  const [errors, setErrors] = useState<Errors>({})
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = validate(values, image)
    setErrors(found)
    if (Object.keys(found).length) return

    setSaving(true)
    try {
      const body = {
        name: values.name.trim(),
        description: values.description.trim(),
        icon: values.icon,
        image,
      }
      const data = await api<{ message: string }>(
        category ? `/api/categories/${category._id}` : "/api/categories",
        { method: category ? "PATCH" : "POST", body }
      )
      toast.success(data.message)
      router.refresh()
      onDone()
      if (!category) {
        setValues({ name: "", description: "", icon: "" })
        setImage(null)
      }
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const field = (key: "name" | "description") => ({
    id: `category-${key}`,
    value: values[key],
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `category-${key}-error` : undefined,
  })
  const error = (key: keyof Errors) =>
    errors[key] && (
      <p
        id={`category-${key}-error`}
        role="alert"
        className="mt-1.5 text-xs text-destructive"
      >
        {errors[key]}
      </p>
    )

  return (
    <form
      id="category-form"
      onSubmit={submit}
      noValidate
      className="order-first scroll-mt-24 rounded-3xl border border-border bg-card p-5 sm:p-6 xl:sticky xl:top-24 xl:order-0"
    >
      <h2 className="font-heading text-xl font-semibold">
        {category ? `Edit ${category.name}` : "New category"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {category
          ? "Changes show on the home and packages pages right away."
          : "Caterers pick a category for each package they list."}
      </p>

      <div className="mt-5 space-y-5">
        <ImageUpload
          value={image}
          onChange={(url) => {
            setImage(url)
            setErrors((e) => ({ ...e, image: undefined }))
          }}
          onBusyChange={setUploading}
          folder="categories"
          label="Cover photo"
          aspect="aspect-2/1 sm:aspect-3/1 xl:aspect-2/1"
          error={errors.image}
        />
        <div>
          <label htmlFor="category-name" className="text-sm font-semibold">
            Name
          </label>
          <input
            {...field("name")}
            maxLength={60}
            placeholder="Iftar Catering"
            onChange={(e) => set("name", e.target.value)}
            className={input}
          />
          {error("name")}
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <label
              htmlFor="category-description"
              className="text-sm font-semibold"
            >
              Description
            </label>
            <span className="text-xs text-muted-foreground tabular-nums">
              {values.description.trim().length} / 300
            </span>
          </div>
          <textarea
            {...field("description")}
            rows={4}
            maxLength={300}
            placeholder="What kind of events these packages are for."
            onChange={(e) => set("description", e.target.value)}
            className={cn(input, "resize-none")}
          />
          {error("description")}
        </div>
        <fieldset>
          <legend className="text-sm font-semibold">Icon</legend>
          <div className="mt-2 grid grid-cols-4 gap-2 *:min-w-0">
            {ICONS.map((icon) => (
              <label
                key={icon}
                className={cn(
                  "grid h-12 cursor-pointer place-items-center rounded-xl border transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/25",
                  values.icon === icon
                    ? "border-terracotta bg-terracotta/10 text-terracotta"
                    : "border-border text-muted-foreground hover:bg-muted"
                )}
              >
                <input
                  type="radio"
                  name="category-icon"
                  value={icon}
                  checked={values.icon === icon}
                  onChange={() => set("icon", icon)}
                  className="sr-only"
                  aria-label={icon}
                />
                <CategoryIcon name={icon} size={20} />
              </label>
            ))}
          </div>
          {error("icon")}
        </fieldset>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-t border-border pt-5">
        <Button type="submit" disabled={saving || uploading}>
          {saving && <LoaderCircle aria-hidden className="animate-spin" />}
          {category ? "Save changes" : "Create category"}
        </Button>
        {category && (
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={onDone}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
