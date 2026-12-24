"use client"

import Image from "next/image"
import { useEffect, useId, useRef, useState } from "react"
import { Camera, UserRound } from "lucide-react"
import { IMAGE_TYPES, MAX_IMAGE_MB, imageFileError } from "@/app/lib/upload"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Picks a photo and previews it. The parent uploads it when the form is saved,
// and remounts the picker (new key) to reset it.
export function PhotoPicker({
  label = "Profile photo",
  current,
  onChange,
  disabled = false,
}: {
  label?: string
  current?: string | null
  onChange: (next: { file: File | null; removed: boolean }) => void
  disabled?: boolean
}) {
  const id = useId()
  const [error, setError] = useState("")
  const [removed, setRemoved] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)

  const previewRef = useRef<string | null>(null)

  function showPreview(file: File | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = file ? URL.createObjectURL(file) : null
    setPreview(previewRef.current)
  }

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    },
    []
  )

  const shown = preview ?? (removed ? null : current)

  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      <div className="mt-2 flex items-center gap-4">
        <div className="grid size-18 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-secondary text-muted-foreground">
          {shown ? (
            <Image
              src={shown}
              alt=""
              width={72}
              height={72}
              unoptimized={!!preview}
              className="size-full object-cover"
            />
          ) : (
            <UserRound aria-hidden size={28} />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor={id}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "has-focus-visible:ring-3 has-focus-visible:ring-ring/40",
              disabled && "pointer-events-none opacity-55"
            )}
          >
            <Camera aria-hidden />
            {shown ? "Change photo" : "Choose photo"}
            <input
              id={id}
              type="file"
              accept={IMAGE_TYPES.join(",")}
              disabled={disabled}
              className="sr-only"
              onChange={(e) => {
                const picked = e.target.files?.[0]
                e.target.value = ""
                if (!picked) return
                const problem = imageFileError(picked)
                setError(problem ?? "")
                if (problem) return
                setRemoved(false)
                showPreview(picked)
                onChange({ file: picked, removed: false })
              }}
            />
          </label>
          {shown && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                setError("")
                setRemoved(true)
                showPreview(null)
                onChange({ file: null, removed: true })
              }}
              className="px-2 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:opacity-55"
            >
              Remove
            </button>
          )}
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      ) : (
        <p className="mt-2 text-xs font-normal text-muted-foreground">
          JPG, PNG, WebP or AVIF, up to {MAX_IMAGE_MB} MB.
        </p>
      )}
    </div>
  )
}
