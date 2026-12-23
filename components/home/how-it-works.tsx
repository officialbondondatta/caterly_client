import { CalendarCheck, ChefHat, CreditCard, Search } from "lucide-react"
import { Reveal } from "@/components/motion/reveal"
import { SectionHeading } from "./section-heading"

const steps = [
  {
    icon: Search,
    title: "Pick a package",
    text: "Compare menus, minimum guests and price per guest from caterers in Dhaka.",
  },
  {
    icon: CalendarCheck,
    title: "Send a booking request",
    text: "Choose the date, time, address and guest count. The total is price per guest times guests, so it never changes.",
  },
  {
    icon: ChefHat,
    title: "The caterer confirms",
    text: "You get a notification when they accept. Follow each step from preparation to serving in your dashboard.",
  },
  {
    icon: CreditCard,
    title: "Pay after the event",
    text: "Once the event is marked completed, pay the full amount by card and leave a review.",
  },
]

export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="bg-oat/45 py-20 lg:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="How it works"
            title={
              <span id="how-heading">From menu to paid in four steps</span>
            }
          >
            No quotes or back and forth. The price on the package is the price
            you pay.
          </SectionHeading>
        </Reveal>

        <div className="relative mt-14">
          {/* Dotted line joining the steps on wide screens */}
          <div
            aria-hidden
            className="absolute top-14 right-[12%] left-[12%] hidden border-t-2 border-dashed border-terracotta/25 lg:block"
          />
          <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="relative">
                <Reveal delay={i * 0.1} className="h-full">
                  <div className="flex h-full flex-col items-center rounded-3xl border border-border/70 bg-card p-7 text-center shadow-sm shadow-espresso/5">
                    <div className="relative">
                      <span className="grid size-14 place-items-center rounded-2xl bg-terracotta text-primary-foreground shadow-lg shadow-terracotta/25">
                        <step.icon aria-hidden size={24} />
                      </span>
                      <span className="absolute -top-2 -right-3 grid size-7 place-items-center rounded-full border-2 border-card bg-honey font-heading text-sm font-bold text-ink">
                        {i + 1}
                      </span>
                    </div>
                    <h3 className="mt-6 font-heading text-xl font-semibold">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {step.text}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
