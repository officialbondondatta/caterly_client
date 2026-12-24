"use client"

import { api, ApiError } from "./api"

export type UploadFolder =
  "packages" | "menu-items" | "categories" | "avatars" | "businesses"

export const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]
export const MAX_IMAGE_MB = 5

type Signature = {
  timestamp: number
  folder: string
  allowed_formats: string
  signature: string
  apiKey: string
  uploadUrl: string
}

export function imageFileError(file: File) {
  if (!IMAGE_TYPES.includes(file.type))
    return "Choose a JPG, PNG, WebP or AVIF image."
  if (file.size > MAX_IMAGE_MB * 1024 * 1024)
    return `Choose an image under ${MAX_IMAGE_MB} MB.`
  return null
}

// The API signs the upload, then the browser sends the file straight to Cloudinary.
export async function uploadImage(
  file: File,
  folder: UploadFolder
): Promise<string> {
  const problem = imageFileError(file)
  if (problem) throw new ApiError(problem, 400)

  const sig = await api<Signature>("/api/uploads/signature", {
    query: { folder },
  })
  const form = new FormData()
  form.append("file", file)
  form.append("api_key", sig.apiKey)
  form.append("timestamp", String(sig.timestamp))
  form.append("folder", sig.folder)
  form.append("allowed_formats", sig.allowed_formats)
  form.append("signature", sig.signature)

  let response: Response
  try {
    response = await fetch(sig.uploadUrl, { method: "POST", body: form })
  } catch {
    throw new ApiError(
      "Could not upload the image. Check your connection and try again.",
      0
    )
  }
  const data = await response.json().catch(() => null)
  if (!response.ok || typeof data?.secure_url !== "string") {
    throw new ApiError(
      data?.error?.message ?? "The image upload failed. Try another image.",
      response.status
    )
  }
  return data.secure_url
}
