import type { Metadata } from "next"
import { Clock, Mail, MapPin, Phone, Plus } from "lucide-react"
import { isTopic } from "@/app/lib/contact"
import { getSession } from "@/app/lib/session"
import { contact } from "@/components/layout/navigation"
import { ContactForm } from "./contact-form"

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Questions about a booking, or want to list your catering business on Caterly? Get in touch.",
}

const faqs = [
  {
    q: "Can I change or cancel a booking?",
    a: "You can cancel from your dashboard while the booking is still pending. Once the caterer has confirmed it, message us or call the caterer and we'll help sort it out.",
  },
  {
    q: "When do I pay?",
    a: "After the event. When the caterer marks it completed, a Pay button appears on the booking and you pay the full amount by card.",
  },
  {
    q: "How do I list my catering business?",
    a: 'Choose "Become a catering partner" in the form. We set up caterer accounts ourselves after a short call, so there is no caterer sign-up page.',
  },
  {
    q: "Is the price per guest final?",
    a: "Yes. The total is the package price per guest times your guest count, worked out by Caterly. Caterers can't add charges to a booking.",
  },
]

const details = [
  {
    icon: Mail,
    label: "Email",
    value: contact.email,
    href: `mailto:${contact.email}`,
  },
  {
    icon: Phone,
    label: "Phone",
    value: contact.phone,
    href: `tel:${contact.phone.replace(/\s/g, "")}`,
  },
  { icon: MapPin, label: "Office", value: contact.address },
  { icon: Clock, label: "Hours", value: contact.hours },
]

export default async function ContactPage({
  searchParams,
}: PageProps<"/contact">) {
  const topicParam = (await searchParams).topic
  const topic =
    typeof topicParam === "string" && isTopic(topicParam)
      ? topicParam
      : "general"
  const session = await getSession()

  return (
    <div className="bg-linear-to-b from-oat/60 via-background to-background">
      <div className="mx-auto w-full max-w-7xl px-5 pt-12 pb-20 sm:px-8 lg:pt-16 lg:pb-28">
        <header className="max-w-2xl">
          <p className="text-sm font-bold tracking-[0.18em] text-terracotta uppercase">
            Contact
          </p>
          <h1 className="mt-3 font-heading text-4xl leading-tight font-semibold text-balance sm:text-5xl">
            {topic === "partner"
              ? "List your catering business"
              : "Get in touch"}
          </h1>
          <p className="mt-4 text-lg leading-8 text-pretty text-muted-foreground">
            {topic === "partner"
              ? "Tell us about your kitchen and the events you cater. We'll call you to talk it through."
              : "Questions about a package or a booking? Send a message or call us during office hours."}
          </p>
        </header>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
          <div className="space-y-8">
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {details.map(({ icon: Icon, label, value, href }) => (
                <li
                  key={label}
                  className="flex gap-4 rounded-3xl border border-border bg-card p-5"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-terracotta/10 text-terracotta">
                    <Icon aria-hidden size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-muted-foreground">{label}</p>
                    {href ? (
                      <a
                        href={href}
                        className="font-semibold wrap-break-word hover:text-terracotta hover:underline"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="font-semibold">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div>
              <p className="text-sm font-semibold text-muted-foreground">
                Follow Caterly
              </p>
              <ul className="mt-3 flex gap-2">
                {contact.socials.map(({ label, href, icon: Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label}
                      className="grid size-11 place-items-center rounded-full border border-border bg-card transition-colors hover:border-terracotta/40 hover:text-terracotta"
                    >
                      <Icon className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ContactForm
            key={topic}
            defaultTopic={topic}
            defaultName={session?.user.name}
            defaultEmail={session?.user.email}
          />
        </div>

        <section aria-labelledby="faq-heading" className="mt-20 max-w-3xl">
          <h2 id="faq-heading" className="font-heading text-3xl font-semibold">
            Quick answers
          </h2>
          <ul className="mt-6 divide-y divide-border rounded-3xl border border-border bg-card">
            {faqs.map((item) => (
              <li key={item.q}>
                <details className="group px-6 py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <Plus
                      aria-hidden
                      size={18}
                      className="shrink-0 text-terracotta transition-transform group-open:rotate-45"
                    />
                  </summary>
                  <p className="mt-3 leading-7 text-muted-foreground">
                    {item.a}
                  </p>
                </details>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
