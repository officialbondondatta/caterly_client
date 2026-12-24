"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Popover } from "@base-ui/react/popover"
import {
  Bell,
  BookOpenCheck,
  CalendarDays,
  CreditCard,
  LoaderCircle,
  UserRound,
} from "lucide-react"
import { api, ApiError } from "@/app/lib/api"
import { cn } from "@/lib/utils"

type Notification = {
  _id: string
  type: "booking" | "event" | "payment" | "account"
  title: string
  message: string
  link: string | null
  read: boolean
  createdAt: string
}

const icons = {
  booking: BookOpenCheck,
  event: CalendarDays,
  payment: CreditCard,
  account: UserRound,
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" })
function ago(iso: string) {
  const minutes = Math.round((new Date(iso).getTime() - Date.now()) / 60000)
  if (Math.abs(minutes) < 60) return relative.format(minutes, "minute")
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return relative.format(hours, "hour")
  return relative.format(Math.round(hours / 24), "day")
}

export function NotificationBell() {
  const router = useRouter()
  const [unread, setUnread] = useState(0)
  const [items, setItems] = useState<Notification[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)

  const refreshCount = useCallback(async () => {
    try {
      const data = await api<{ unread: number }>(
        "/api/notifications/unread-count"
      )
      setUnread(data.unread)
    } catch (error) {
      // Signed out or API down: the badge just stays as it is.
      if (error instanceof ApiError && error.status === 401) setUnread(0)
    }
  }, [])

  // Checks again every minute and whenever the tab gets focus.
  useEffect(() => {
    const first = setTimeout(refreshCount, 0)
    const timer = setInterval(refreshCount, 60_000)
    window.addEventListener("focus", refreshCount)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
      window.removeEventListener("focus", refreshCount)
    }
  }, [refreshCount])

  async function load() {
    setFailed(false)
    try {
      const data = await api<{ notifications: Notification[]; unread: number }>(
        "/api/notifications",
        {
          query: { limit: 8 },
        }
      )
      setItems(data.notifications)
      setUnread(data.unread)
    } catch {
      setFailed(true)
    }
  }

  async function openItem(item: Notification) {
    setOpen(false)
    if (!item.read) {
      setItems(
        (list) =>
          list?.map((n) => (n._id === item._id ? { ...n, read: true } : n)) ??
          null
      )
      setUnread((n) => Math.max(0, n - 1))
      api(`/api/notifications/${item._id}/read`, { method: "PATCH" }).catch(
        () => refreshCount()
      )
    }
    if (item.link) router.push(item.link)
  }

  async function readAll() {
    setItems((list) => list?.map((n) => ({ ...n, read: true })) ?? null)
    setUnread(0)
    try {
      await api("/api/notifications/read-all", { method: "PATCH" })
    } catch {
      refreshCount()
    }
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) load()
      }}
    >
      <Popover.Trigger
        aria-label={
          unread ? `Notifications, ${unread} unread` : "Notifications"
        }
        className="relative flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-terracotta data-popup-open:border-terracotta/40"
      >
        <Bell aria-hidden size={19} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-terracotta px-1 text-[0.68rem] font-bold text-primary-foreground ring-2 ring-background">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={10} align="end" className="z-50">
          <Popover.Popup className="w-[min(22rem,calc(100vw-2rem))] origin-(--transform-origin) rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl shadow-espresso/10 transition-[transform,opacity] outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <Popover.Title className="font-heading text-lg font-semibold">
                Notifications
              </Popover.Title>
              {unread > 0 && (
                <button
                  type="button"
                  onClick={readAll}
                  className="cursor-pointer text-xs font-bold text-terracotta hover:underline"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto p-2">
              {failed ? (
                <p className="p-4 text-center text-sm text-muted-foreground">
                  Notifications couldn&apos;t be loaded.{" "}
                  <button
                    type="button"
                    onClick={load}
                    className="cursor-pointer font-semibold text-terracotta hover:underline"
                  >
                    Try again
                  </button>
                </p>
              ) : items === null ? (
                <div
                  role="status"
                  className="grid place-items-center p-6 text-muted-foreground"
                >
                  <LoaderCircle
                    aria-label="Loading notifications"
                    className="animate-spin"
                  />
                </div>
              ) : items.length === 0 ? (
                <p className="p-6 text-center text-sm text-muted-foreground">
                  Nothing yet. Updates about your bookings and payments show up
                  here.
                </p>
              ) : (
                <ul>
                  {items.map((item) => {
                    const Icon = icons[item.type] ?? Bell
                    return (
                      <li key={item._id}>
                        <button
                          type="button"
                          onClick={() => openItem(item)}
                          className={cn(
                            "flex w-full cursor-pointer gap-3 rounded-xl p-3 text-left transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none",
                            !item.read && "bg-terracotta/6"
                          )}
                        >
                          <span
                            className={cn(
                              "grid size-9 shrink-0 place-items-center rounded-full",
                              item.read
                                ? "bg-muted text-muted-foreground"
                                : "bg-terracotta/12 text-terracotta"
                            )}
                          >
                            <Icon aria-hidden size={16} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-start justify-between gap-2">
                              <span
                                className={cn(
                                  "text-sm",
                                  item.read ? "font-semibold" : "font-bold"
                                )}
                              >
                                {item.title}
                              </span>
                              {!item.read && (
                                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-terracotta">
                                  <span className="sr-only">Unread</span>
                                </span>
                              )}
                            </span>
                            <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-muted-foreground">
                              {item.message}
                            </span>
                            <span className="mt-1 block text-[0.7rem] text-muted-foreground/80">
                              {ago(item.createdAt)}
                            </span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
