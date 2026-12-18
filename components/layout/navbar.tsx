"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { Menu as Dropdown } from "@base-ui/react/menu"
import { ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react"
import { authClient } from "@/app/lib/auth-client"
import { Brand } from "./brand"
import { navigation } from "./navigation"
import { cn } from "@/lib/utils"

const actionClass = "inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState("")
  const [failedImage, setFailedImage] = useState<string | null>(null)
  const mobileTrigger = useRef<HTMLButtonElement>(null)
  const user = session?.user

  async function logout() {
    setSigningOut(true)
    setError("")
    try {
      const result = await authClient.signOut()
      if (result.error) throw new Error("Sign out failed")
      setMobileOpen(false)
      router.push("/")
      router.refresh()
    } catch {
      setError("Unable to log out. Please try again.")
    } finally {
      setSigningOut(false)
    }
  }

  function navLinks(mobile = false) {
    return navigation.map(({ label, href }) => {
      const active = href === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
      return <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={() => setMobileOpen(false)} className={cn("rounded-lg px-3 py-3 text-sm font-medium transition-colors hover:bg-orange-50 hover:text-orange-700 focus-visible:outline-2 focus-visible:outline-orange-500 dark:hover:bg-orange-950", active ? "text-orange-600" : "text-muted-foreground", mobile && "block")}>{label}</Link>
    })
  }

  const authActions = isPending ? (
    <div role="status" className="h-11 w-28 animate-pulse rounded-lg bg-muted"><span className="sr-only">Loading account</span></div>
  ) : user ? (
    <>
      <Link href="/dashboard" onClick={() => setMobileOpen(false)} className={cn(actionClass, "gap-2 hover:bg-muted")}><LayoutDashboard size={16} aria-hidden="true" />Dashboard</Link>
      <Dropdown.Root>
        <Dropdown.Trigger disabled={signingOut} aria-label={`Open account menu for ${user.name || "your account"}`} className="flex min-h-11 items-center gap-2 rounded-full border border-border p-1.5 pr-3 focus-visible:outline-2 focus-visible:outline-orange-500">
          <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-100 text-sm font-semibold text-orange-800">
            {user.image && failedImage !== user.image ? <Image src={user.image} alt={user.name || "Profile"} width={32} height={32} unoptimized onError={() => setFailedImage(user.image ?? null)} className="size-8 object-cover" /> : (user.name || user.email || "U").slice(0, 1).toUpperCase()}
          </span>
          <ChevronDown size={15} aria-hidden="true" />
        </Dropdown.Trigger>
        <Dropdown.Portal>
          <Dropdown.Positioner sideOffset={8} align="end" className="z-50">
            <Dropdown.Popup className="w-64 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-xl outline-none">
              <div className="border-b border-border px-3 py-3"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div>
              <Dropdown.LinkItem closeOnClick render={<Link href="/dashboard" />} onClick={() => setMobileOpen(false)} className="mt-1 flex items-center gap-2 rounded-lg px-3 py-3 text-sm outline-none data-highlighted:bg-muted"><LayoutDashboard size={16} />Dashboard</Dropdown.LinkItem>
              <Dropdown.Item disabled={signingOut} onClick={logout} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-3 text-sm text-red-600 outline-none data-highlighted:bg-muted data-disabled:opacity-50"><LogOut size={16} />{signingOut ? "Logging out…" : "Logout"}</Dropdown.Item>
            </Dropdown.Popup>
          </Dropdown.Positioner>
        </Dropdown.Portal>
      </Dropdown.Root>
    </>
  ) : (
    <><Link href="/login" onClick={() => setMobileOpen(false)} className={cn(actionClass, "border border-border hover:bg-muted")}>Login</Link><Link href="/register" onClick={() => setMobileOpen(false)} className={cn(actionClass, "bg-orange-600 text-white hover:bg-orange-700")}>Register</Link></>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur" onKeyDown={(event) => { if (event.key === "Escape" && mobileOpen) { setMobileOpen(false); mobileTrigger.current?.focus() } }}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Brand />
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">{navLinks()}</nav>
        <div className="hidden items-center gap-2 lg:flex">{authActions}</div>
        <button ref={mobileTrigger} type="button" aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileOpen} aria-controls="mobile-navigation" onClick={() => setMobileOpen(!mobileOpen)} className="flex size-11 items-center justify-center rounded-lg border border-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-orange-500 lg:hidden">{mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
      </div>
      {mobileOpen && <div id="mobile-navigation" className="border-t border-border px-5 pb-5 lg:hidden"><nav aria-label="Mobile navigation" className="py-2">{navLinks(true)}</nav><div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">{authActions}</div></div>}
      {error && <p role="alert" className="px-5 pb-3 text-center text-sm text-red-600">{error}</p>}
    </header>
  )
}
