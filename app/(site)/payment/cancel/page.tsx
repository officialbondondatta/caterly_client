import type { Metadata } from "next"
import Link from "next/link"
import { CircleX } from "lucide-react"
import { requireUser } from "@/app/lib/session"
import { stripe } from "@/app/lib/stripe"
import { buttonVariants } from "@/components/ui/button"
import { PaymentToast } from "@/components/payments/payment-toast"

export const metadata: Metadata = { title: "Checkout cancelled" }

export default async function PaymentCancelPage({
  searchParams,
}: PageProps<"/payment/cancel">) {
  const user = await requireUser("/dashboard/customer/bookings")
  const { session_id } = await searchParams

  let bookingId: string | null = null
  if (typeof session_id === "string" && /^cs_[A-Za-z0-9_]+$/.test(session_id)) {
    const checkout = await stripe.checkout.sessions
      .retrieve(session_id)
      .catch(() => null)
    if (checkout && checkout.metadata?.customerId === user.id) {
      bookingId = checkout.metadata.bookingId ?? null
      // Close the abandoned session so it can't be paid from an old tab.
      if (checkout.status === "open")
        await stripe.checkout.sessions.expire(session_id).catch(() => null)
    }
  }

  return (
    <section className="flex min-h-[70svh] items-center justify-center bg-linear-to-b from-oat/60 to-background px-5 py-16">
      <PaymentToast
        tone="info"
        message="Checkout cancelled. You haven't been charged."
      />
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-lg shadow-espresso/5 sm:p-10">
        <CircleX
          aria-hidden
          size={48}
          className="mx-auto text-muted-foreground"
        />
        <h1 className="mt-4 font-heading text-3xl font-semibold">
          Checkout cancelled
        </h1>
        <p className="mt-3 leading-7 text-muted-foreground">
          Nothing was charged. Your booking is still waiting for payment, and
          you can pay whenever you&apos;re ready.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={
              bookingId
                ? `/dashboard/customer/bookings/${bookingId}`
                : "/dashboard/customer/bookings"
            }
            className={buttonVariants()}
          >
            {bookingId ? "Back to the booking" : "My bookings"}
          </Link>
        </div>
      </div>
    </section>
  )
}
