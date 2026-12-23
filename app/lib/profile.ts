export function profileError(name: string, image?: string | null) {
  if (!name.trim() || name.length > 100)
    return "Enter a name of up to 100 characters."
  if (
    image &&
    (image.length > 2048 ||
      !URL.canParse(image) ||
      new URL(image).protocol !== "https:")
  )
    return "Enter a valid HTTPS profile photo URL."
}

export const passwordMin = 12
export const passwordMax = 128
