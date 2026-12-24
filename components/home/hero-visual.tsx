"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, MotionConfig, useReducedMotion } from "motion/react"
import { BadgeCheck, Star } from "lucide-react"
import { bdt } from "@/app/lib/format"
import type { PackageCard } from "@/app/lib/types"
import { cn } from "@/lib/utils"

const ease = [0.22, 1, 0.36, 1] as const

// Three photos of featured packages, stacked like plates on a table.
const frames = [
  {
    className: "left-0 top-6 w-[62%] aspect-[4/5] -rotate-3 z-10",
    delay: 0.15,
  },
  { className: "right-0 top-0 w-[46%] aspect-square rotate-4", delay: 0.3 },
  {
    className: "right-[6%] bottom-0 w-[50%] aspect-[5/4] -rotate-2 z-20",
    delay: 0.45,
  },
]

export function HeroVisual({ packages }: { packages: PackageCard[] }) {
  const reduce = useReducedMotion()
  const lead = packages[0]
  const float = (y: number, duration: number) =>
    reduce
      ? {}
      : {
          animate: { y: [0, y, 0] },
          transition: {
            duration,
            repeat: Infinity,
            ease: "easeInOut" as const,
          },
        }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative mx-auto aspect-[1/1.02] w-full max-w-xl lg:max-w-none">
        {frames.map((frame, i) => {
          const pkg = packages[i]
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: frame.delay, ease }}
              className={cn(
                "absolute overflow-hidden rounded-[2rem] border-4 border-card bg-oat shadow-2xl shadow-espresso/15",
                frame.className
              )}
            >
              {pkg ? (
                <Link
                  href={`/packages/${pkg._id}`}
                  className="group block size-full"
                  aria-label={pkg.name}
                >
                  <Image
                    src={pkg.image}
                    alt={pkg.name}
                    fill
                    sizes="(min-width: 1024px) 30vw, 60vw"
                    preload={i === 0}
                    fetchPriority={i === 0 ? "high" : undefined}
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
              ) : (
                <div className="size-full bg-linear-to-br from-honey/30 via-oat to-terracotta/25" />
              )}
            </motion.div>
          )
        })}

        {lead && (
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.75, ease }}
            className="absolute bottom-[14%] -left-2 z-30 sm:-left-6"
          >
            <motion.div
              {...float(-8, 5)}
              className="max-w-60 rounded-2xl border border-border bg-card/95 p-4 shadow-xl shadow-espresso/10 backdrop-blur"
            >
              <p className="text-xs font-semibold text-olive">
                {lead.businessName}
              </p>
              <p className="mt-0.5 font-heading leading-snug font-semibold">
                {lead.name}
              </p>
              <div className="mt-2 flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold text-terracotta">
                  {bdt(lead.pricePerPerson)}
                </span>
                {lead.rating?.count ? (
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Star
                      aria-hidden
                      size={14}
                      className="fill-honey text-honey"
                    />
                    {lead.rating.average.toFixed(1)}
                  </span>
                ) : (
                  <span className="text-muted-foreground">per guest</span>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9, ease }}
          className="absolute top-[38%] -right-1 z-30 sm:-right-4"
        >
          <motion.p
            {...float(7, 6)}
            className="flex items-center gap-2 rounded-full bg-olive px-4 py-2 text-sm font-semibold text-cream shadow-lg shadow-olive/30"
          >
            <BadgeCheck aria-hidden size={17} />
            Pay after the event
          </motion.p>
        </motion.div>
      </div>
    </MotionConfig>
  )
}
