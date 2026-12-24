"use client"

import Image from "next/image"
import { useId, useState } from "react"
import { ImagePlus, LoaderCircle, X } from "lucide-react"
import { errorMessage } from "@/app/lib/api"
import {
  IMAGE_TYPES,
  imageFileError,
  uploadImage,
  type UploadFolder,
} from "@/app/lib/upload"
import { cn } from "@/lib/utils"

// Uploads to Cloudinary as soon as a file is picked and hands back the URL.
export function ImageUpload({
  value,
  onChange,
  onBusyChange,
  folder,
  label,
  error,
  className,
  aspect = "aspect-4/3",
}: {
  value: string | null
  onChange: (url: string | null) => void
  onBusyChange?: (busy: boolean) => void
  folder: UploadFolder
  label: string
  error?: string
  className?: string
  aspect?: string
}) {
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState("")
  const message = problem || error

  async function pick(file: File) {
    const bad = imageFileError(file)
    if (bad) return setProblem(bad)
    setProblem("")
    setBusy(true)
    onBusyChange?.(true)
    try {
      onChange(await uploadImage(file, folder))
    } catch (e) {
      setProblem(errorMessage(e))
    } finally {
      setBusy(false)
      onBusyChange?.(false)
    }
  }

  return (
    <div className={className}>
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-dashed bg-secondary/60",
          aspect,
          message ? "border-destructive" : "border-border"
        )}
      >
        {value && (
          <Image
            src={value}
            alt=""
            fill
            sizes="(min-width: 1024px) 400px, 100vw"
            className="object-cover"
          />
        )}
        <label
          htmlFor={id}
          className={cn(
            "absolute inset-0 grid cursor-pointer place-items-center text-sm font-semibold transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/40 has-focus-visible:ring-inset",
            value
              ? "bg-ink/0 text-transparent hover:bg-ink/45 hover:text-cream has-focus-visible:bg-ink/45 has-focus-visible:text-cream"
              : "text-muted-foreground hover:text-foreground",
            busy && "pointer-events-none bg-ink/45 text-cream"
          )}
        >
          <span className="flex flex-col items-center gap-1.5 px-3 text-center">
            {busy ? (
              <LoaderCircle aria-hidden className="animate-spin" />
            ) : (
              <ImagePlus aria-hidden />
            )}
            {busy
              ? "Uploading…"
              : value
                ? `Replace ${label.toLowerCase()}`
                : label}
          </span>
          <input
            id={id}
            type="file"
            accept={IMAGE_TYPES.join(",")}
            disabled={busy}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ""
              if (file) pick(file)
            }}
          />
        </label>
        {value && !busy && (
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={`Remove ${label.toLowerCase()}`}
            className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-card/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-card"
          >
            <X aria-hidden size={16} />
          </button>
        )}
      </div>
      {message && (
        <p role="alert" className="mt-1.5 text-xs text-destructive">
          {message}
        </p>
      )}
    </div>
  )
}
