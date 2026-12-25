import type { Metadata } from "next"
import Link from "next/link"
import { Mail, Phone, UserRound } from "lucide-react"
import { CONTACT_TOPICS, type ContactTopic } from "@/app/lib/contact"
import { listMessages, type ContactMessage } from "@/app/lib/contact-messages"
import { count, when } from "@/app/lib/format"
import { requireRole } from "@/app/lib/session"
import {
  EmptyList,
  firstParam,
  listHref,
  pickParam,
} from "@/components/admin/list-filters"
import { MessageActions } from "@/components/admin/message-actions"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/packages/pagination"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Messages" }

const BASE = "/dashboard/admin/messages"
const SHOW = ["new", "handled", "all"] as const
const SHOW_LABELS: Record<(typeof SHOW)[number], string> = {
  new: "New",
  handled: "Handled",
  all: "All",
}
const TOPICS = ["all", ...CONTACT_TOPICS.map((t) => t.value)] as const
const topicLabel = (t: string) =>
  t === "partner"
    ? "Partner requests"
    : (CONTACT_TOPICS.find((c) => c.value === t)?.label ?? "All topics")
const DEFAULTS = { show: "new", topic: "all" }

type Query = {
  show: (typeof SHOW)[number]
  topic: (typeof TOPICS)[number]
  page: number
}
const href = (q: Query) =>
  listHref(BASE, { show: q.show, topic: q.topic, page: q.page }, DEFAULTS)

export default async function AdminMessagesPage({
  searchParams,
}: PageProps<"/dashboard/admin/messages">) {
  await requireRole("Admin")
  const params = await searchParams
  const query: Query = {
    show: pickParam(params.show, SHOW),
    topic: pickParam(params.topic, TOPICS),
    page: Math.max(1, Math.floor(Number(firstParam(params.page))) || 1),
  }

  const data = await listMessages({
    status: query.show === "all" ? undefined : query.show,
    topic: query.topic === "all" ? undefined : (query.topic as ContactTopic),
    page: query.page,
  })
  const newPartner = data.newByTopic.partner ?? 0

  return (
    <>
      <PageHeader
        title="Messages"
        description="Everything sent through the contact form. Partner requests come from caterers who want to sell on Caterly."
      />

      {newPartner > 0 && query.topic !== "partner" && (
        <p className="mt-6 rounded-3xl border border-terracotta/30 bg-terracotta/8 px-5 py-4 text-sm">
          <span className="font-semibold">
            {newPartner === 1
              ? "1 new partner request"
              : `${newPartner} new partner requests`}
          </span>{" "}
          waiting for an answer.{" "}
          <Link
            href={href({ show: "new", topic: "partner", page: 1 })}
            className="font-semibold text-terracotta hover:underline"
          >
            Show them
          </Link>
        </p>
      )}

      <div className="mt-6 space-y-3">
        <Chips
          label="Filter by status"
          options={SHOW.map((s) => ({
            label: SHOW_LABELS[s],
            href: href({ ...query, show: s, page: 1 }),
            current: query.show === s,
          }))}
        />
        <Chips
          label="Filter by topic"
          options={TOPICS.map((t) => ({
            label: topicLabel(t),
            href: href({ ...query, topic: t, page: 1 }),
            current: query.topic === t,
          }))}
        />
      </div>

      {data.total === 0 ? (
        <EmptyList>
          {query.show === "new"
            ? "No new messages. You're all caught up."
            : "No messages match these filters."}
        </EmptyList>
      ) : data.items.length === 0 ? (
        <EmptyList>
          There is no page {query.page}.{" "}
          <Link
            href={href({ ...query, page: 1 })}
            className="font-semibold text-terracotta hover:underline"
          >
            Go to page 1
          </Link>
        </EmptyList>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted-foreground">
            {count(data.total)} {data.total === 1 ? "message" : "messages"}
          </p>
          <ul className="mt-3 space-y-3">
            {data.items.map((m) => (
              <MessageCard key={m._id} m={m} />
            ))}
          </ul>
          <Pagination
            page={query.page}
            totalPages={data.totalPages}
            hrefFor={(page) => href({ ...query, page })}
          />
        </>
      )}
    </>
  )
}

function MessageCard({ m }: { m: ContactMessage }) {
  const canPromote =
    m.topic === "partner" && m.account?.role === "Customer" ? m.account : null
  return (
    <li
      className={cn(
        "rounded-3xl border border-border bg-card p-5",
        m.status === "handled" && "bg-card/60"
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">{m.name}</p>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                m.topic === "partner"
                  ? "bg-terracotta/12 text-terracotta"
                  : "bg-secondary text-muted-foreground"
              )}
            >
              {CONTACT_TOPICS.find((t) => t.value === m.topic)?.label}
            </span>
            {m.status === "handled" && (
              <span className="rounded-full bg-olive/15 px-2.5 py-0.5 text-xs font-semibold text-olive">
                Handled
              </span>
            )}
          </div>
          <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
            <li className="flex min-w-0 items-center gap-1.5">
              <Mail aria-hidden size={15} className="shrink-0" />
              <a
                href={`mailto:${m.email}`}
                className="wrap-anywhere hover:text-foreground hover:underline"
              >
                {m.email}
              </a>
            </li>
            {m.phone && (
              <li className="flex items-center gap-1.5">
                <Phone aria-hidden size={15} className="shrink-0" />
                <a
                  href={`tel:${m.phone.replace(/\s/g, "")}`}
                  className="hover:text-foreground hover:underline"
                >
                  {m.phone}
                </a>
              </li>
            )}
          </ul>
        </div>
        <p className="text-xs text-muted-foreground">{when(m.createdAt)}</p>
      </div>

      <p className="mt-4 rounded-2xl bg-muted/60 px-4 py-3 text-sm leading-6 wrap-break-word whitespace-pre-line">
        {m.message}
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <AccountNote m={m} />
        <MessageActions
          id={m._id}
          status={m.status}
          caterer={
            canPromote
              ? {
                  userId: canPromote._id,
                  name: canPromote.name,
                  email: canPromote.email,
                }
              : undefined
          }
        />
      </div>
    </li>
  )
}

function AccountNote({ m }: { m: ContactMessage }) {
  const a = m.account
  if (!a) {
    return (
      <p className="text-sm text-muted-foreground">
        No Caterly account uses this email.
        {m.topic === "partner" &&
          " Ask them to register first, then make them a caterer here."}
      </p>
    )
  }
  const page =
    a.role === "Catering Manager"
      ? `/dashboard/admin/managers/${a._id}`
      : a.role === "Customer"
        ? `/dashboard/admin/customers/${a._id}`
        : null
  return (
    <p className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
      <UserRound aria-hidden size={15} className="shrink-0" />
      <span className="min-w-0">
        Account:{" "}
        {page ? (
          <Link
            href={page}
            className="font-semibold text-foreground hover:underline"
          >
            {a.name}
          </Link>
        ) : (
          <span className="font-semibold text-foreground">{a.name}</span>
        )}
        {a.role === "Customer"
          ? ", customer"
          : a.role === "Catering Manager"
            ? ", already a caterer"
            : ", admin"}
      </span>
    </p>
  )
}

function Chips({
  label,
  options,
}: {
  label: string
  options: { label: string; href: string; current: boolean }[]
}) {
  return (
    <nav
      aria-label={label}
      className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0"
    >
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {options.map((o) => (
          <li key={o.label}>
            <Link
              href={o.href}
              scroll={false}
              aria-current={o.current ? "page" : undefined}
              className={cn(
                "inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
                o.current
                  ? "border-espresso bg-espresso text-cream dark:border-cream dark:bg-cream dark:text-espresso"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              {o.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
