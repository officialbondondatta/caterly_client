"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { Menu as Dropdown } from "@base-ui/react/menu"
import { toast } from "sonner"
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react"
import { authClient } from "@/app/lib/auth-client"
import { clearToken } from "@/app/lib/api"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Brand } from "./brand"
import { navigation } from "./navigation"
import { ThemeToggle } from "./theme-toggle"
import { NotificationBell } from "@/components/dashboard/notification-bell"

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  // The menu remembers which page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const mobileOpen = openOn === pathname
  const setMobileOpen = (open: boolean) => setOpenOn(open ? pathname : null)
  const [signingOut, setSigningOut] = useState(false)
  const [failedImage, setFailedImage] = useState<string | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const mobileTrigger = useRef<HTMLButtonElement>(null)
  const user = session?.user

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  async function logout() {
    setSigningOut(true)
    try {
      const result = await authClient.signOut()
      if (result.error) throw new Error("Sign out failed")
      clearToken()
      toast.success("Logged out.")
      router.push("/")
      router.refresh()
    } catch {
      toast.error("Unable to log out. Please try again.")
    } finally {
      setSigningOut(false)
    }
  }

  function isActive(href: string) {
    return href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`)
  }

  const avatar = user && (
    <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-oat font-heading text-sm font-semibold text-terracotta ring-2 ring-card">
      {user.image && failedImage !== user.image ? (
        <Image
          src={user.image}
          alt=""
          width={36}
          height={36}
          unoptimized
          onError={() => setFailedImage(user.image ?? null)}
          className="size-9 object-cover"
        />
      ) : (
        (user.name || user.email || "U").slice(0, 1).toUpperCase()
      )}
    </span>
  )

  const authActions = isPending ? (
    <div
      role="status"
      className="h-11 w-36 animate-pulse rounded-full bg-muted"
    >
      <span className="sr-only">Loading account</span>
    </div>
  ) : user ? (
    <>
      <Link href="/dashboard" className={buttonVariants({ variant: "ghost" })}>
        <LayoutDashboard aria-hidden="true" />
        Dashboard
      </Link>
      <Dropdown.Root>
        <Dropdown.Trigger
          disabled={signingOut}
          aria-label={`Open account menu for ${user.name || "your account"}`}
          className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card p-1 pr-3 transition-colors hover:border-terracotta/40 focus-visible:outline-2 focus-visible:outline-terracotta data-popup-open:border-terracotta/40"
        >
          {avatar}
          <ChevronDown
            size={15}
            aria-hidden="true"
            className="text-muted-foreground"
          />
        </Dropdown.Trigger>
        <Dropdown.Portal>
          <Dropdown.Positioner sideOffset={10} align="end" className="z-50">
            <Dropdown.Popup className="w-64 origin-(--transform-origin) rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl shadow-espresso/10 transition-[transform,opacity] outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
              <div className="flex items-center gap-3 border-b border-border px-2 pt-2 pb-3">
                {avatar}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                  {user.role && (
                    <span className="mt-1 inline-block rounded-full bg-accent px-2 py-0.5 text-[0.7rem] font-bold text-accent-foreground">
                      {user.role}
                    </span>
                  )}
                </div>
              </div>
              <Dropdown.LinkItem
                closeOnClick
                render={<Link href="/dashboard" />}
                className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold outline-none data-highlighted:bg-secondary"
              >
                <LayoutDashboard size={16} aria-hidden="true" />
                Dashboard
              </Dropdown.LinkItem>
              <Dropdown.LinkItem
                closeOnClick
                render={<Link href="/dashboard/profile" />}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold outline-none data-highlighted:bg-secondary"
              >
                <UserRound size={16} aria-hidden="true" />
                My profile
              </Dropdown.LinkItem>
              <Dropdown.Item
                disabled={signingOut}
                onClick={logout}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-destructive outline-none data-highlighted:bg-destructive/10 data-disabled:opacity-50"
              >
                <LogOut size={16} aria-hidden="true" />
                {signingOut ? "Logging out…" : "Logout"}
              </Dropdown.Item>
            </Dropdown.Popup>
          </Dropdown.Positioner>
        </Dropdown.Portal>
      </Dropdown.Root>
    </>
  ) : (
    <>
      <Link href="/login" className={buttonVariants({ variant: "outline" })}>
        Login
      </Link>
      <Link href="/register" className={buttonVariants()}>
        Register
      </Link>
    </>
  )

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300",
        scrolled || mobileOpen
          ? "border-border bg-background/90 shadow-sm shadow-espresso/5 backdrop-blur-md"
          : "border-transparent bg-background"
      )}
      onKeyDown={(event) => {
        if (event.key === "Escape" && mobileOpen) {
          setMobileOpen(false)
          mobileTrigger.current?.focus()
        }
      }}
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Brand />

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 rounded-full border border-border bg-card/70 p-1 lg:flex"
        >
          {navigation.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-terracotta",
                isActive(href)
                  ? "bg-terracotta text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {user && <NotificationBell />}
          {authActions}
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
          {user && <NotificationBell />}
          <button
            ref={mobileTrigger}
            type="button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-terracotta"
          >
            {mobileOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="animate-in border-t border-border px-5 pt-2 pb-6 duration-200 fade-in slide-in-from-top-2 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col py-2">
            {navigation.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={cn(
                  "rounded-xl px-4 py-3 text-base font-semibold transition-colors",
                  isActive(href)
                    ? "bg-secondary text-terracotta"
                    : "text-foreground hover:bg-secondary"
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            {authActions}
          </div>
        </div>
      )}
    </header>
  )
}
