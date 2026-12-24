"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, MotionConfig } from "motion/react"
import { ArrowUp, MessageCircle, RotateCcw, X } from "lucide-react"
import { api, errorMessage } from "@/app/lib/api"
import { authClient } from "@/app/lib/auth-client"
import { bdt } from "@/app/lib/format"
import type { PackageCard } from "@/app/lib/types"
import { cn } from "@/lib/utils"

type Message = {
  role: "user" | "assistant"
  content: string
  packages?: PackageCard[]
}
type ChatReply = { reply: string; packages: PackageCard[] }

const MAX_LENGTH = 1000

const GUEST_STARTERS = [
  "Wedding food for 150 guests under 1,000 BDT each",
  "Which packages work for an office lunch?",
  "How does payment work?",
]
const CUSTOMER_STARTERS = [
  "What is the status of my bookings?",
  "Do I have anything to pay?",
  "Suggest a birthday package for 40 guests",
]

// Caterers and admins have their own tools, so the chat shows on the public site and the customer dashboard.
function visibleOn(pathname: string) {
  return (
    !pathname.startsWith("/dashboard") ||
    pathname.startsWith("/dashboard/customer")
  )
}

export function AssistantWidget() {
  const pathname = usePathname()
  const { data: session } = authClient.useSession()
  const userId = session?.user.id ?? null
  const isCustomer = session?.user.role === "Customer"

  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [owner, setOwner] = useState(userId)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // A chat can include someone's bookings, so it is cleared when the account changes.
  if (owner !== userId) {
    setOwner(userId)
    setMessages([])
    setError(null)
  }

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    })
  }, [messages, sending, error])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  if (!visibleOn(pathname)) return null

  async function send(history: Message[]) {
    setMessages(history)
    setError(null)
    setSending(true)
    try {
      const data = await api<ChatReply>("/api/assistant/chat", {
        method: "POST",
        body: {
          messages: history.map(({ role, content }) => ({ role, content })),
        },
      })
      setMessages([
        ...history,
        { role: "assistant", content: data.reply, packages: data.packages },
      ])
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSending(false)
    }
  }

  function submit(text: string) {
    const content = text.trim()
    if (!content || sending) return
    setDraft("")
    send([...messages, { role: "user", content }])
  }

  function closeOnSmallScreens() {
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false)
  }

  const starters = isCustomer ? CUSTOMER_STARTERS : GUEST_STARTERS
  const lastIsUser = messages.at(-1)?.role === "user"

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.section
            key="panel"
            role="dialog"
            aria-label="Caterly Assistant"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            className="fixed inset-x-3 top-20 bottom-3 z-50 flex origin-bottom-right flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-espresso/20 sm:inset-auto sm:right-6 sm:bottom-24 sm:h-[min(36rem,calc(100svh-8rem))] sm:w-96"
          >
            <header className="flex items-center gap-3 border-b border-border bg-secondary/60 px-4 py-3">
              <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
                <MessageCircle className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-heading text-base font-semibold">
                  Caterly Assistant
                </h2>
                <p className="text-xs text-muted-foreground">
                  {isCustomer
                    ? "Packages and your bookings"
                    : "Packages, prices and booking"}
                </p>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([])
                    setError(null)
                  }}
                  disabled={sending}
                  aria-label="Start a new chat"
                  title="Start a new chat"
                  className="grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-card hover:text-foreground disabled:opacity-50"
                >
                  <RotateCcw className="size-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </header>

            <div
              ref={listRef}
              aria-live="polite"
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
            >
              {messages.length === 0 && (
                <div className="space-y-4">
                  <p className="rounded-2xl rounded-tl-sm bg-secondary px-4 py-3 text-sm leading-relaxed">
                    Hi
                    {session?.user.name
                      ? ` ${session.user.name.split(" ")[0]}`
                      : ""}
                    . Tell me about your event, the number of guests and your
                    budget, and I&apos;ll point you to packages that fit.
                  </p>
                  <div className="flex flex-col items-end gap-2">
                    {starters.map((text) => (
                      <button
                        key={text}
                        type="button"
                        onClick={() => submit(text)}
                        className="cursor-pointer rounded-full border border-terracotta/30 bg-card px-3.5 py-1.5 text-left text-sm text-terracotta transition-colors hover:bg-terracotta/10"
                      >
                        {text}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message, index) =>
                message.role === "user" ? (
                  <p
                    key={index}
                    className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line text-primary-foreground"
                  >
                    {message.content}
                  </p>
                ) : (
                  <div key={index} className="max-w-[92%] space-y-2">
                    <p className="w-fit rounded-2xl rounded-tl-sm bg-secondary px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line">
                      {message.content}
                    </p>
                    {message.packages?.map((pkg) => (
                      <Link
                        key={pkg._id}
                        href={`/packages/${pkg._id}`}
                        onClick={closeOnSmallScreens}
                        className="flex items-center gap-3 rounded-2xl border border-border bg-background p-2 transition-colors hover:border-terracotta/40"
                      >
                        <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-oat">
                          {pkg.image && (
                            <Image
                              src={pkg.image}
                              alt=""
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">
                            {pkg.name}
                          </span>
                          {pkg.businessName && (
                            <span className="block truncate text-xs text-muted-foreground">
                              {pkg.businessName}
                            </span>
                          )}
                          <span className="block text-xs font-semibold text-terracotta">
                            {bdt(pkg.pricePerPerson)} per person
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                )
              )}

              {sending && (
                <div
                  className="flex w-fit gap-1 rounded-2xl rounded-tl-sm bg-secondary px-4 py-3.5"
                  aria-label="Typing"
                >
                  {[0, 1, 2].map((dot) => (
                    <motion.span
                      key={dot}
                      className="size-1.5 rounded-full bg-muted-foreground"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        delay: dot * 0.15,
                      }}
                    />
                  ))}
                </div>
              )}

              {error && (
                <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                  <p>{error}</p>
                  {lastIsUser && (
                    <button
                      type="button"
                      onClick={() => send(messages)}
                      className="mt-1 cursor-pointer font-semibold underline underline-offset-4"
                    >
                      Try again
                    </button>
                  )}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                submit(draft)
              }}
              className="border-t border-border p-3"
            >
              <div className="flex items-end gap-2 rounded-2xl border border-input bg-background p-1.5 pl-3.5 has-focus-visible:border-terracotta/50 has-focus-visible:ring-3 has-focus-visible:ring-ring/20">
                <label htmlFor="assistant-input" className="sr-only">
                  Message
                </label>
                <textarea
                  id="assistant-input"
                  ref={inputRef}
                  rows={1}
                  value={draft}
                  maxLength={MAX_LENGTH}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing
                    ) {
                      e.preventDefault()
                      submit(draft)
                    }
                  }}
                  placeholder="Ask about a package or your event"
                  className="field-sizing-content max-h-32 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  aria-label="Send"
                  className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-terracotta-deep disabled:cursor-default disabled:opacity-40"
                >
                  <ArrowUp className="size-4" />
                </button>
              </div>
              <p className="mt-2 px-1 text-[0.7rem] text-muted-foreground">
                Answers come from Caterly&apos;s package list. Check the package
                page before booking.
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? "Close Caterly Assistant" : "Open Caterly Assistant"}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        className={cn(
          "fixed right-4 bottom-4 z-50 h-13 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 font-bold text-primary-foreground shadow-lg shadow-espresso/20 transition-colors hover:bg-terracotta-deep sm:right-6 sm:bottom-6",
          open ? "hidden sm:flex" : "flex"
        )}
      >
        {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
        <span className={cn(open && "sr-only")}>Ask Caterly</span>
      </motion.button>
    </MotionConfig>
  )
}
