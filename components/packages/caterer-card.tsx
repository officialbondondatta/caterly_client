import Image from "next/image"
import { MapPin, Phone } from "lucide-react"
import type { Caterer } from "@/app/lib/types"
import { initials } from "@/components/reviews/review-parts"

const since = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Dhaka",
})

export function CatererCard({ caterer }: { caterer: Caterer }) {
  const name = caterer.businessName ?? caterer.name
  const logo = caterer.businessImage ?? caterer.image

  return (
    <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
      <div className="flex items-center gap-4">
        {logo ? (
          <Image
            src={logo}
            alt=""
            width={64}
            height={64}
            className="size-16 shrink-0 rounded-2xl object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="grid size-16 shrink-0 place-items-center rounded-2xl bg-olive/15 font-heading text-xl font-semibold text-olive"
          >
            {initials(name)}
          </span>
        )}
        <div>
          <h3 className="font-heading text-2xl font-semibold">{name}</h3>
          <p className="text-sm text-muted-foreground">
            Run by {caterer.name} · On Caterly since{" "}
            {since.format(new Date(caterer.createdAt))}
          </p>
        </div>
      </div>
      {caterer.businessDescription && (
        <p className="mt-5 leading-7 text-muted-foreground">
          {caterer.businessDescription}
        </p>
      )}
      <ul className="mt-5 space-y-2 text-sm">
        {caterer.businessAddress && (
          <li className="flex items-start gap-2">
            <MapPin
              aria-hidden
              size={16}
              className="mt-0.5 shrink-0 text-terracotta"
            />
            {caterer.businessAddress}
          </li>
        )}
        {caterer.businessPhone && (
          <li className="flex items-center gap-2">
            <Phone aria-hidden size={16} className="shrink-0 text-terracotta" />
            <a
              href={`tel:${caterer.businessPhone.replace(/\s/g, "")}`}
              className="hover:text-terracotta hover:underline"
            >
              {caterer.businessPhone}
            </a>
          </li>
        )}
      </ul>
    </div>
  )
}
