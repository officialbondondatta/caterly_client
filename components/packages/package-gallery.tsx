"use client"

import { useState } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

export function PackageGallery({
  images,
  name,
}: {
  images: string[]
  name: string
}) {
  const [active, setActive] = useState(0)
  if (!images.length)
    return (
      <div className="aspect-4/3 rounded-3xl bg-oat sm:aspect-video lg:aspect-4/3" />
    )

  return (
    <div>
      <div className="relative aspect-4/3 overflow-hidden rounded-3xl bg-oat sm:aspect-video lg:aspect-4/3">
        <Image
          key={images[active]}
          src={images[active]}
          alt={active === 0 ? name : `${name}, photo ${active + 1}`}
          fill
          preload={active === 0}
          fetchPriority={active === 0 ? "high" : undefined}
          sizes="(min-width: 1024px) 760px, 100vw"
          className="animate-in object-cover duration-300 fade-in"
        />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-pressed={i === active}
                className={cn(
                  "relative block aspect-square w-full cursor-pointer overflow-hidden rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  i === active
                    ? "ring-2 ring-terracotta"
                    : "opacity-75 hover:opacity-100"
                )}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
