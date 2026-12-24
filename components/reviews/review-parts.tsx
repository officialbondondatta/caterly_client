import Image from "next/image"
import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

export function Stars({
  rating,
  size = 16,
  className,
}: {
  rating: number
  size?: number
  className?: string
}) {
  return (
    <span
      className={cn("flex gap-0.5", className)}
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, star) => (
        <Star
          key={star}
          aria-hidden
          size={size}
          className={
            star < Math.round(rating) ? "fill-honey text-honey" : "text-border"
          }
        />
      ))}
    </span>
  )
}

export function Avatar({
  name,
  image,
  className,
}: {
  name: string
  image?: string | null
  className?: string
}) {
  if (image) {
    return (
      <Image
        src={image}
        alt=""
        width={44}
        height={44}
        className={cn("size-11 shrink-0 rounded-full object-cover", className)}
      />
    )
  }
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-full bg-terracotta/12 font-heading font-semibold text-terracotta",
        className
      )}
    >
      {initials(name)}
    </span>
  )
}
