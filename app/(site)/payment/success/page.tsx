import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { CircleAlert, CircleCheck, Clock } from "lucide-react"
import { serverFetch } from "@/app/lib/api-server"
import { bdt, when } from "@/app/lib/format"
import { requireUser } from "@/app/lib/session"
import { stripe } from "@/app/lib/stripe"
import { buttonVariants } from "@/components/ui/button"
import { PaymentToast } from "@/components/payments/payment-toast"

export const metadata: Metadata = { title: "Payment" }

type Verify = {
  status: "Paid" | "Pending" | "Failed" | "Refunded"
  message: string
  bookingId: string
  payment: {
    transactionId: string
    amount: number
    method?: string
    paidAt?: string
  } | null
}

export default async function PaymentSuccessPage({
  searchParams,
}: PageProps<"/payment/success">) {
  const user = await requireUser("/dashboard/customer/payments")
  const { session_id } = await searchParams
  if (
    typeof session_id !== "string" ||
    !/^cs_[A-Za-z0-9_]+$/.test(session_id)
  ) {
    redirect("/dashboard/customer/payments")
  }

  const checkout = await stripe.checkout.sessions
    .retrieve(session_id)
    .catch(() => null)
  // Someone else's session, or one that doesn't exist, gets no details.
  if (!checkout || checkout.metadata?.customerId !== user.id)
    redirect("/dashboard/customer/payments")
  const bookingId = checkout.metadata.bookingId
  const bookingHref = `/dashboard/customer/bookings/${bookingId}`
  if (checkout.status === "open") redirect(bookingHref)
  if (checkout.status === "expired")
    redirect(`/payment/cancel?session_id=${session_id}`)

  // Express checks the session with Stripe again and records the payment. Safe to repeat on refresh.
  const result = await serverFetch<Verify>("/api/payments/checkout-verify", {
    method: "POST",
    auth: true,
    body: { sessionId: session_id },
  })
  const verify = result.ok ? result.data : null
  const status =
    verify?.status ??
    (checkout.payment_status === "paid" ? "Unverified" : "Pending")

  const view = {
    Paid: {
      icon: CircleCheck,
      tone: "success" as const,
      title: "Payment received",
      color: "text-olive",
    },
    Pending: {
      icon: Clock,
      tone: "info" as const,
      title: "Payment is processing",
      color: "text-honey",
    },
    Refunded: {
      icon: CircleAlert,
      tone: "error" as const,
      title: "Payment refunded",
      color: "text-terracotta",
    },
    Failed: {
      icon: CircleAlert,
      tone: "error" as const,
      title: "Payment didn't go through",
      color: "text-destructive",
    },
    Unverified: {
      icon: Clock,
      tone: "info" as const,
      title: "Payment received, still checking",
      color: "text-honey",
    },
  }[status]
  const message =
    verify?.message ??
    (status === "Unverified"
      ? "Stripe took the payment but we couldn't update your booking yet. Refresh this page in a moment. You don't need to pay again."
      : "Your payment hasn't been confirmed yet. Check back shortly.")
  const Icon = view.icon

  return (
    <section className="flex min-h-[70svh] items-center justify-center bg-linear-to-b from-oat/60 to-background px-5 py-16">
      <PaymentToast tone={view.tone} message={message} />
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-lg shadow-espresso/5 sm:p-10">
        <Icon aria-hidden size={48} className={`mx-auto ${view.color}`} />
        <h1 className="mt-4 font-heading text-3xl font-semibold">
          {view.title}
        </h1>
        <p className="mt-3 leading-7 text-muted-foreground">{message}</p>

        {verify?.payment && (
          <dl className="mt-6 space-y-2 rounded-2xl bg-oat/50 p-4 text-left text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="font-semibold">{bdt(verify.payment.amount)}</dd>
            </div>
            {verify.payment.method && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Method</dt>
                <dd className="font-semibold">{verify.payment.method}</dd>
              </div>
            )}
            {verify.payment.paidAt && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Paid</dt>
                <dd className="font-semibold">{when(verify.payment.paidAt)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Transaction</dt>
              <dd className="font-mono text-xs font-semibold">
                {verify.payment.transactionId}
              </dd>
            </div>
          </dl>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={bookingHref} className={buttonVariants()}>
            View booking
          </Link>
          <Link
            href="/dashboard/customer/payments"
            className={buttonVariants({ variant: "secondary" })}
          >
            Payment history
          </Link>
        </div>
      </div>
    </section>
  )
}
