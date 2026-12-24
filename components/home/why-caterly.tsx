import { BadgeCheck, CreditCard, ListChecks, ReceiptText } from "lucide-react"
import { serverApi } from "@/app/lib/api-server"
import { bdt, count } from "@/app/lib/format"
import type { PackageCard } from "@/app/lib/types"
import { Reveal } from "@/components/motion/reveal"
import { SectionHeading } from "./section-heading"

const reasons = [
  {
    icon: ReceiptText,
    title: "The price is fixed",
    text: "Every package shows a price per guest. Caterly calculates the total, and nobody can change it after you book.",
  },
  {
    icon: BadgeCheck,
    title: "Caterers are checked",
    text: "Only caterers approved by the Caterly team can list packages, and customer reviews stay on each one.",
  },
  {
    icon: ListChecks,
    title: "You see every step",
    text: "Confirmed, preparation, in progress, completed. Your dashboard updates as the caterer moves your event along.",
  },
  {
    icon: CreditCard,
    title: "Pay when it's done",
    text: "Nothing is charged upfront. You pay the full amount by card through Stripe after the event.",
  },
]

export async function WhyCaterly() {
  // The example bill uses a real package so the numbers match the site.
  const data = await serverApi<{ packages: PackageCard[] }>(
    "/api/packages/featured",
    {
      query: { limit: 6 },
      revalidate: 300,
    }
  )
  const example =
    data?.packages.find((p) => p.pricePerPerson * p.minGuests < 100_000) ??
    data?.packages[0]
  const guests = example ? Math.max(example.minGuests, 40) : 0

  return (
    <section
      aria-labelledby="why-heading"
      className="mx-auto w-full max-w-7xl px-5 pt-20 pb-14 sm:px-8 lg:pt-28 lg:pb-16"
    >
      <div className="grid items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <Reveal>
            <SectionHeading
              eyebrow="Why Caterly"
              title={
                <span id="why-heading">
                  Booking catering without the haggling
                </span>
              }
            />
          </Reveal>
          <ul className="mt-10 grid gap-x-8 gap-y-9 sm:grid-cols-2">
            {reasons.map((r, i) => (
              <li key={r.title}>
                <Reveal delay={i * 0.08}>
                  <span className="grid size-12 place-items-center rounded-2xl bg-olive/12 text-olive">
                    <r.icon aria-hidden size={22} />
                  </span>
                  <h3 className="mt-4 font-heading text-xl font-semibold">
                    {r.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {r.text}
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        {example && (
          <Reveal delay={0.15}>
            <figure className="relative mx-auto max-w-md rotate-1 rounded-3xl border border-border bg-card p-7 shadow-2xl shadow-espresso/10 sm:p-9">
              <div
                aria-hidden
                className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 rounded-sm bg-honey/50"
              />
              <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
                Example booking
              </p>
              <p className="mt-3 font-heading text-2xl font-semibold">
                {example.name}
              </p>
              <p className="text-sm text-olive">{example.businessName}</p>

              <dl className="mt-7 space-y-3 border-y border-dashed border-border py-5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Price per guest</dt>
                  <dd className="font-semibold">
                    {bdt(example.pricePerPerson)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Guests</dt>
                  <dd className="font-semibold">x {count(guests)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Extra fees</dt>
                  <dd className="font-semibold">None</dd>
                </div>
              </dl>
              <div className="mt-5 flex items-end justify-between gap-4">
                <span className="text-sm font-semibold">Total</span>
                <span className="font-heading text-3xl font-semibold text-terracotta">
                  {bdt(example.pricePerPerson * guests)}
                </span>
              </div>
              <figcaption className="mt-6 flex items-center gap-2 rounded-2xl bg-olive/10 px-4 py-3 text-sm font-medium text-olive">
                <CreditCard aria-hidden size={17} className="shrink-0" />
                Paid by card after the event is completed
              </figcaption>
            </figure>
          </Reveal>
        )}
      </div>
    </section>
  )
}
