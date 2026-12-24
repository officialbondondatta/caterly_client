import Link from "next/link"
import { ArrowRight, ChefHat } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Reveal } from "@/components/motion/reveal"
import { cn } from "@/lib/utils"

export function PartnerCta() {
  return (
    <section
      aria-labelledby="partner-heading"
      className="mx-auto w-full max-w-7xl px-5 pt-4 pb-20 sm:px-8 lg:pb-24"
    >
      <Reveal>
        <div className="relative overflow-hidden rounded-[2.5rem] bg-terracotta px-7 py-14 text-primary-foreground sm:px-14 lg:py-16">
          <div
            aria-hidden
            className="absolute -right-24 -bottom-24 size-80 rounded-full bg-honey/25 blur-2xl"
          />
          <ChefHat
            aria-hidden
            size={220}
            strokeWidth={1}
            className="absolute -top-6 right-6 hidden rotate-12 text-cream/10 lg:block"
          />
          <div className="relative max-w-2xl">
            <p className="text-sm font-bold tracking-[0.18em] text-linen/80 uppercase">
              For caterers
            </p>
            <h2
              id="partner-heading"
              className="mt-3 font-heading text-4xl leading-tight font-semibold text-balance sm:text-5xl"
            >
              Run a catering business in Dhaka?
            </h2>
            <p className="mt-4 text-lg leading-8 text-primary-foreground/85">
              List your packages on Caterly and get booking requests with the
              date, guest count and total already filled in. Create an account,
              then message us and we&apos;ll set it up as a caterer account.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact?topic=partner"
                className={buttonVariants({ variant: "light", size: "lg" })}
              >
                Talk to us
                <ArrowRight aria-hidden size={18} />
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "border-2 border-linen/60 bg-transparent text-linen hover:border-linen hover:bg-linen/10 hover:text-linen"
                )}
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
