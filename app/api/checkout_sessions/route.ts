import { NextResponse, type NextRequest } from "next/server"
import { serverFetch } from "@/app/lib/api-server"
import { getSession } from "@/app/lib/session"
import { stripe } from "@/app/lib/stripe"
import type { BookingDetail } from "@/app/lib/types"

const bookingPage = (id: string) => `/dashboard/customer/bookings/${id}`

// The Pay button posts here. The amount comes from the booking on the server, never from the form.
export async function POST(request: NextRequest) {
  const origin = request.nextUrl.origin
  const back = (path: string) =>
    NextResponse.redirect(new URL(path, origin), 303)

  const form = await request.formData().catch(() => null)
  const bookingId = String(form?.get("bookingId") ?? "")
  if (!/^[a-f0-9]{24}$/i.test(bookingId))
    return back("/dashboard/customer/bookings")

  const session = await getSession()
  if (!session)
    return back(`/login?next=${encodeURIComponent(bookingPage(bookingId))}`)
  if (session.user.role !== "Customer") return back("/dashboard")

  const result = await serverFetch<{ booking: BookingDetail }>(
    `/api/bookings/${bookingId}`,
    { auth: true }
  )
  if (!result.ok)
    return back(
      result.status === 404
        ? "/dashboard/customer/bookings"
        : `${bookingPage(bookingId)}?checkout=failed`
    )

  const booking = result.data.booking
  if (booking.status !== "Completed" || booking.paymentStatus === "Paid") {
    return back(`${bookingPage(bookingId)}?checkout=unavailable`)
  }

  try {
    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: booking.guestCount,
          price_data: {
            currency: "bdt",
            unit_amount: Math.round(booking.pricePerPerson * 100),
            product_data: {
              name: booking.packageSnapshot.name,
              description: `${booking.packageSnapshot.businessName ?? "Caterly"} · ${booking.eventType} · price per guest`,
              ...(booking.packageSnapshot.image && {
                images: [booking.packageSnapshot.image],
              }),
            },
          },
        },
      ],
      customer_email: session.user.email,
      client_reference_id: bookingId,
      metadata: { bookingId, customerId: session.user.id },
      payment_intent_data: {
        metadata: { bookingId, customerId: session.user.id },
      },
      // The shortest Stripe allows, so an old tab can't be used to pay much later.
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment/cancel?session_id={CHECKOUT_SESSION_ID}`,
    })
    if (!checkout.url) throw new Error("Stripe returned no checkout URL")
    return NextResponse.redirect(checkout.url, 303)
  } catch (error) {
    console.error(
      "Checkout session failed",
      error instanceof Error ? error.message : error
    )
    return back(`${bookingPage(bookingId)}?checkout=failed`)
  }
}
