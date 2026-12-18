import Link from "next/link"
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react"
import { Brand } from "./brand"
import { navigation, contact } from "./navigation"
import { Newsletter } from "./newsletter"

export function Footer() {
  return (
    <footer className="bg-stone-950 text-stone-100">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 py-10 md:flex-row md:items-center">
          <div><p className="mb-2 text-xs font-semibold tracking-[0.2em] text-orange-400 uppercase">A seat at our table</p><h2 className="text-2xl font-semibold tracking-tight">Good food. Great moments.</h2><p className="mt-2 text-sm text-stone-400">Get event inspiration and fresh ideas in your inbox.</p></div>
          <Newsletter />
        </div>
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
          <div><Brand /><p className="mt-5 max-w-xs text-sm leading-7 text-stone-400">Bringing people together through memorable food. Discover catering for celebrations, workplace gatherings, and everything in between.</p><div className="mt-5 flex flex-wrap gap-4">{contact.socials.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (demo link, opens in a new tab)`} className="inline-flex items-center gap-1 py-2 text-xs text-stone-300 transition-colors hover:text-orange-400">{label}<ArrowUpRight size={12} aria-hidden="true" /></a>)}</div></div>
          <div><h3 className="mb-5 text-sm font-semibold">Quick links</h3><nav aria-label="Footer navigation" className="flex flex-col items-start gap-4">{navigation.map(({ label, href }) => <Link key={href} href={href} className="text-sm text-stone-400 transition-colors hover:text-orange-400">{label}</Link>)}</nav></div>
          <div><h3 className="mb-5 text-sm font-semibold">Explore CaterPro</h3><nav aria-label="More CaterPro links" className="flex flex-col items-start gap-4"><Link href="/services" className="text-sm text-stone-400 hover:text-orange-400">Our services</Link><Link href="/about" className="text-sm text-stone-400 hover:text-orange-400">Our story</Link><Link href="/contact" className="text-sm text-stone-400 hover:text-orange-400">Plan your event</Link><Link href="/register" className="text-sm text-stone-400 hover:text-orange-400">Join CaterPro</Link></nav></div>
          <div><h3 className="mb-5 text-sm font-semibold">Let’s talk</h3><address className="space-y-4 text-sm text-stone-400 not-italic"><p className="flex items-start gap-3"><Mail size={17} className="mt-0.5 shrink-0 text-orange-400" aria-hidden="true" /><a href={`mailto:${contact.email}`} className="break-all hover:text-orange-400">{contact.email}</a></p><p className="flex items-start gap-3"><Phone size={17} className="shrink-0 text-orange-400" aria-hidden="true" /><a href={`tel:${contact.phone}`} className="hover:text-orange-400">{contact.phone}</a></p><p className="flex items-start gap-3"><MapPin size={17} className="shrink-0 text-orange-400" aria-hidden="true" />{contact.address}</p></address><p className="mt-4 text-xs text-stone-500">Demo email and social links</p></div>
        </div>
        <div className="flex flex-col justify-between gap-3 border-t border-white/10 py-6 text-xs text-stone-400 sm:flex-row"><p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p><p>Made for moments worth sharing.</p></div>
      </div>
    </footer>
  )
}
