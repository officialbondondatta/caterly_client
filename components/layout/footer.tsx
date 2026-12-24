import Link from "next/link"
import { Clock, Mail, MapPin, Phone } from "lucide-react"
import { Brand } from "./brand"
import { contact, footerPages, navigation } from "./navigation"
import { Newsletter } from "./newsletter"

const linkClass =
  "text-sm text-linen/65 transition-colors hover:text-honey focus-visible:outline-2 focus-visible:outline-honey rounded"

export function Footer() {
  return (
    <footer className="mt-auto bg-ink text-linen">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        {/* Newsletter band */}
        <div className="flex flex-col justify-between gap-8 border-b border-linen/10 py-12 md:flex-row md:items-center">
          <div className="max-w-md">
            <p className="mb-3 text-xs font-bold tracking-[0.22em] text-honey uppercase">
              Newsletter
            </p>
            <h2 className="font-heading text-3xl font-medium text-linen">
              New catering packages, once a month.
            </h2>
          </div>
          <Newsletter />
        </div>

        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.2fr_1.4fr]">
          <div>
            <Brand tone="light" />
            <p className="mt-5 max-w-xs text-sm leading-7 text-linen/65">
              Caterly lists catering packages from verified local caterers.
              Prices are fixed per guest, and you pay once the event is done.
            </p>
            <ul className="mt-6 flex gap-2" aria-label="Social media">
              {contact.socials.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Caterly on ${label} (opens in a new tab)`}
                    className="flex size-10 items-center justify-center rounded-full border border-linen/15 text-linen/80 transition-colors hover:border-honey hover:bg-honey hover:text-ink focus-visible:outline-2 focus-visible:outline-honey"
                  >
                    <Icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer quick links">
            <h3 className="mb-5 font-sans text-sm font-bold tracking-wide text-linen">
              Quick links
            </h3>
            <ul className="flex flex-col gap-3.5">
              {navigation.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Important pages">
            <h3 className="mb-5 font-sans text-sm font-bold tracking-wide text-linen">
              Explore
            </h3>
            <ul className="flex flex-col gap-3.5">
              {footerPages.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="mb-5 font-sans text-sm font-bold tracking-wide text-linen">
              Get in touch
            </h3>
            <address className="space-y-4 text-sm text-linen/65 not-italic">
              <p className="flex items-start gap-3">
                <MapPin
                  size={17}
                  className="mt-0.5 shrink-0 text-honey"
                  aria-hidden="true"
                />
                {contact.address}
              </p>
              <p className="flex items-center gap-3">
                <Phone
                  size={17}
                  className="shrink-0 text-honey"
                  aria-hidden="true"
                />
                <a
                  href={`tel:${contact.phone.replace(/\s/g, "")}`}
                  className={linkClass}
                >
                  {contact.phone}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Mail
                  size={17}
                  className="shrink-0 text-honey"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${contact.email}`}
                  className={`${linkClass} break-all`}
                >
                  {contact.email}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Clock
                  size={17}
                  className="shrink-0 text-honey"
                  aria-hidden="true"
                />
                {contact.hours}
              </p>
            </address>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-linen/10 pt-6 pb-24 text-xs text-linen/50 sm:flex-row sm:pb-6">
          <p>© {new Date().getFullYear()} Caterly. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
