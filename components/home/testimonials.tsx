import Image from "next/image"
import Link from "next/link"
import { Quote, Star } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import type { Testimonial } from "@/app/lib/types"
import { Reveal } from "@/components/motion/reveal"
import { SectionHeading } from "./section-heading"

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

export async function Testimonials() {
  const data = await serverApi<{ testimonials: Testimonial[] }>(
    "/api/reviews/testimonials",
    {
      query: { limit: 6 },
      revalidate: 300,
    }
  )
  const reviews = data?.testimonials ?? []
  if (!reviews.length) return null

  return (
    <section
      aria-labelledby="reviews-heading"
      className="bg-oat/45 py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Reviews"
            title={
              <span id="reviews-heading">
                What customers said after their event
              </span>
            }
          >
            Only customers who booked and paid can leave a review.
          </SectionHeading>
        </Reveal>

        <ul className="mt-14 gap-6 md:columns-2 lg:columns-3">
          {reviews.map((r, i) => (
            <li key={r._id} className="mb-6 break-inside-avoid">
              <Reveal delay={(i % 3) * 0.08}>
                <figure className="rounded-3xl border border-border/70 bg-card p-7 shadow-sm shadow-espresso/5">
                  <div className="flex items-center justify-between">
                    <p
                      className="flex gap-0.5"
                      aria-label={`${r.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }, (_, star) => (
                        <Star
                          key={star}
                          aria-hidden
                          size={16}
                          className={
                            star < r.rating
                              ? "fill-honey text-honey"
                              : "text-border"
                          }
                        />
                      ))}
                    </p>
                    <Quote
                      aria-hidden
                      size={26}
                      className="text-terracotta/20"
                    />
                  </div>
                  <blockquote className="mt-4 text-base leading-7 text-foreground/90">
                    {r.comment}
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-border/70 pt-5">
                    {r.customerImage ? (
                      <Image
                        src={r.customerImage}
                        alt=""
                        width={44}
                        height={44}
                        className="size-11 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden
                        className="grid size-11 shrink-0 place-items-center rounded-full bg-terracotta/12 font-heading font-semibold text-terracotta"
                      >
                        {initials(r.customerName)}
                      </span>
                    )}
                    <div className="min-w-0 text-sm">
                      <p className="font-semibold">{r.customerName}</p>
                      <p className="truncate text-muted-foreground">
                        {r.eventType} ·{" "}
                        <Link
                          href={`/packages/${r.packageId}`}
                          className="hover:text-terracotta hover:underline"
                        >
                          {r.packageName}
                        </Link>
                      </p>
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
